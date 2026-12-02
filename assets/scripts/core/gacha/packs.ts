/**
 * 卡包抽取逻辑与概率表。
 * 概率公示页与抽取逻辑共用同一份配置(core/config.ts)。
 */
import { PACK_CONFIGS, RARITY_BASE_PROBABILITY, type PackType } from '../config';
import { generatePerson, type PersonCard } from '../generator/person';
import type { Rng } from '../generator/rng';
import { RARITY_ORDER, rarityRank, type Rarity } from '../scoring/score';

export interface DrawResult {
    card: PersonCard;
    seed: number;
    /** 实际生成次数(满足稀有度下限的重采样次数) */
    attempts: number;
}

/**
 * 抽取一张卡:反复生成直到稀有度达到卡包下限(严格保底,概率公示承诺无条件成立)。
 *
 * 实现说明:不做"重采样 N 次后放行"的上限截断,而是持续重采样直到达标。
 * - 确定性:同 rng 序列结果完全一致;
 * - seed 可重放:返回的 card 恒等于 generatePerson(seed),收藏存档重放不走样;
 * - 必然终止:每档稀有度概率恒大于 0,单次达标概率 ≥ 卡包下限档概率
 *   (最严的命中注定包约 7.2%,期望约 14 次命中),不存在不收敛的 rng 序列。
 */
export function drawCard(packType: PackType, rng: Rng): DrawResult {
    const config = PACK_CONFIGS[packType];
    const floorRank = rarityRank(config.floor);

    for (let attempt = 1; ; attempt++) {
        const seed = Math.floor(rng() * 0x7fffffff);
        const card = generatePerson(seed);
        if (rarityRank(card.rarity) >= floorRank) {
            return { card, seed, attempts: attempt };
        }
    }
}

/**
 * 某卡包的条件概率表(下限以下稀有度概率归 0,其余归一化)。
 * 概率公示页直接读这里,与抽取逻辑同一配置源。
 */
export function getPackProbabilityTable(packType: PackType): Record<Rarity, number> {
    const floorRank = rarityRank(PACK_CONFIGS[packType].floor);
    let total = 0;
    for (const r of RARITY_ORDER) {
        if (rarityRank(r) >= floorRank) total += RARITY_BASE_PROBABILITY[r];
    }
    const table = {} as Record<Rarity, number>;
    for (const r of RARITY_ORDER) {
        table[r] = rarityRank(r) >= floorRank ? RARITY_BASE_PROBABILITY[r] / total : 0;
    }
    return table;
}
