/**
 * 人物生成器:seed 确定性 + 相关性采样管线。
 *
 * 管线顺序固定(保证同 seed 重放一致):
 *   基础(性别/年龄/姓名)→ 学历 → 职业 → 城市/收入 → 房车 → 外在
 *   → 家庭/性格/生活/情感标签 → 爱好 → 六维分 → 综合分/稀有度 → 文案
 *
 * 注意:任何管线顺序或数据池变更都必须递增 GEN_VERSION。
 */
import { GEN_VERSION, RARITY_THRESHOLDS, SCORING_WEIGHTS } from '../config';
import { CITY_TIERS } from '../data/cities';
import { FEMALE_GIVEN_NAMES, MALE_GIVEN_NAMES, SURNAMES } from '../data/names';
import { EDUCATION_CONFIGS, OCCUPATIONS, type EducationLevel } from '../data/occupations';
import {
    EMOTION_TAGS,
    FAMILY_TAGS,
    HOBBIES,
    LIFE_TAGS,
    PERSONALITY_TAGS,
    type Tag,
    type TagDimension,
} from '../data/tags';
import { FLAVOR_TEMPLATES, renderFlavor } from '../data/templates';
import {
    clampScore,
    computeComposite,
    rarityOf,
    type Rarity,
    type SixDimensions,
} from '../scoring/score';
import { mulberry32, pick, randInt, randNormalish, sampleN, weightedPick } from './rng';

export type Gender = 'male' | 'female';

export interface PersonCard {
    seed: number;
    genVersion: number;
    gender: Gender;
    age: number;
    name: string;
    city: string;
    cityTierId: string;
    education: EducationLevel;
    educationLabel: string;
    occupationId: string;
    occupationName: string;
    /** 年收入(万) */
    annualIncome: number;
    hasHouse: boolean;
    hasCar: boolean;
    /** 颜值 0-100 */
    faceScore: number;
    /** 身高 cm */
    height: number;
    familyTag: Tag;
    personalityTags: Tag[];
    lifeTags: Tag[];
    emotionTags: Tag[];
    hobbies: string[];
    dimensions: SixDimensions;
    totalScore: number;
    rarity: Rarity;
    flavor: string;
}

function round1(v: number): number {
    return Math.round(v * 10) / 10;
}

function sumDeltas(tags: readonly Tag[]): number {
    return tags.reduce((acc, t) => acc + t.delta, 0);
}

/** 由 seed 确定性生成一张人物卡 */
export function generatePerson(seed: number, genVersion: number = GEN_VERSION): PersonCard {
    if (genVersion !== GEN_VERSION) {
        throw new Error(`unsupported genVersion: ${genVersion} (current: ${GEN_VERSION})`);
    }
    const rng = mulberry32(seed);

    // 1. 基础
    const gender: Gender = rng() < 0.5 ? 'male' : 'female';
    const age = randInt(rng, 22, 45);
    const surname = pick(rng, SURNAMES);
    const givenName = pick(rng, gender === 'male' ? MALE_GIVEN_NAMES : FEMALE_GIVEN_NAMES);
    const name = surname + givenName;

    // 2. 背景链:学历 → 职业
    const eduConfig = weightedPick(rng, EDUCATION_CONFIGS, (e) => e.weight);
    const occupation = pick(rng, OCCUPATIONS[eduConfig.level]);

    // 3. 城市 → 收入(职业区间 × 城市系数 × 波动)
    const cityTier = weightedPick(rng, CITY_TIERS, (t) => t.weight);
    const city = pick(rng, cityTier.cities);
    const baseIncome = occupation.minIncome + rng() * (occupation.maxIncome - occupation.minIncome);
    const annualIncome = round1(baseIncome * cityTier.incomeMultiplier * (0.85 + 0.3 * rng()));

    // 4. 房车派生(收入越高概率越大)
    const hasHouse = rng() < Math.min(0.9, 0.1 + annualIncome / 60);
    const hasCar = rng() < Math.min(0.9, 0.2 + annualIncome / 80);

    // 5. 外在(独立采样)
    const faceScore = round1(Math.max(1, Math.min(99, 50 + randNormalish(rng) * 16)));
    const heightMean = gender === 'male' ? 172 : 160;
    const heightSd = gender === 'male' ? 6 : 5.5;
    const height = Math.round(heightMean + randNormalish(rng) * heightSd);
    const heightScore = Math.max(0, Math.min(100, 50 + (height - heightMean) * (gender === 'male' ? 3.5 : 4.5)));

    // 6. 标签:家庭 1 个,性格/生活 2-3 个,情感 1-2 个,爱好 2-3 个
    const familyTag = pick(rng, FAMILY_TAGS);
    const personalityTags = sampleN(rng, PERSONALITY_TAGS, randInt(rng, 2, 3));
    const lifeTags = sampleN(rng, LIFE_TAGS, randInt(rng, 2, 3));
    const emotionTags = sampleN(rng, EMOTION_TAGS, randInt(rng, 1, 2));
    const hobbies = sampleN(rng, HOBBIES, randInt(rng, 2, 3));

    // 7. 六维分(2026-12-03 甲方口径:外形/资产/收入/学历/性格/家庭背景)
    // 标签(含生活/情感类展示标签)按各自挂载维度汇总加减分
    const allTags: Tag[] = [familyTag, ...personalityTags, ...lifeTags, ...emotionTags];
    const tagDelta = (dim: TagDimension): number =>
        sumDeltas(allTags.filter((tag) => tag.dimension === dim));

    const logIncome = Math.log(annualIncome + 1);
    const dimensions: SixDimensions = {
        // 外形:颜值/身高为主,运动类标签微调
        appearance: round1(
            clampScore(0.65 * faceScore + 0.35 * heightScore + tagDelta('appearance')),
        ),
        // 资产:房/车/存款(存款由收入水平派生)
        assets: round1(
            clampScore(
                5 + (hasHouse ? 28 : 0) + (hasCar ? 14 : 0) + 10 * logIncome + tagDelta('assets'),
            ),
        ),
        // 收入:收入水平(对数刻度,收入越高边际递减)
        income: round1(clampScore(15 + 16 * logIncome)),
        // 学历:学历层次映射(博士>硕士>本科>大专>高中)
        education: round1(clampScore(eduConfig.educationScore)),
        // 性格:性格标签 + 生活/情感近义标签 + 爱好加成
        personality: round1(clampScore(50 + tagDelta('personality') + hobbies.length * 1.5)),
        // 家庭背景:家庭条件(家庭标签 + 持家/婚史等近义标签)
        family: round1(clampScore(48 + tagDelta('family'))),
    };

    // 8. 综合分与稀有度
    const totalScore = computeComposite(dimensions, SCORING_WEIGHTS);
    const rarity = rarityOf(totalScore, RARITY_THRESHOLDS);

    // 9. 文案
    const flavor = renderFlavor(pick(rng, FLAVOR_TEMPLATES), {
        name,
        occupation: occupation.name,
        hobby: hobbies[0],
        city,
    });

    return {
        seed,
        genVersion,
        gender,
        age,
        name,
        city,
        cityTierId: cityTier.id,
        education: eduConfig.level,
        educationLabel: eduConfig.label,
        occupationId: occupation.id,
        occupationName: occupation.name,
        annualIncome,
        hasHouse,
        hasCar,
        faceScore,
        height,
        familyTag,
        personalityTags,
        lifeTags,
        emotionTags,
        hobbies,
        dimensions,
        totalScore,
        rarity,
        flavor,
    };
}
