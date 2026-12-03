/**
 * 六维评分与稀有度映射(纯函数,数值配置见 core/config.ts)。
 */

/** 稀有度,从低到高 */
export type Rarity = 'R' | 'SR' | 'SSR' | 'UR';

export const RARITY_ORDER: readonly Rarity[] = ['R', 'SR', 'SSR', 'UR'];

export function rarityRank(r: Rarity): number {
    return RARITY_ORDER.indexOf(r);
}

/** 六个评价维度,各 0-100(2026-12-03 甲方口径:外形/资产/收入/学历/性格/家庭背景) */
export interface SixDimensions {
    /** 外形:颜值/身高 */
    appearance: number;
    /** 资产:房/车/存款 */
    assets: number;
    /** 收入:收入水平 */
    income: number;
    /** 学历:学历层次(博士>硕士>本科>大专>高中) */
    education: number;
    /** 性格:性格标签/爱好(生活/情感类标签的加减分也挂在此类近义维度) */
    personality: number;
    /** 家庭背景:家庭条件 */
    family: number;
}

export const DIMENSION_KEYS: readonly (keyof SixDimensions)[] = [
    'appearance',
    'assets',
    'income',
    'education',
    'personality',
    'family',
];

/** 稀有度阈值:综合分 >= 阈值即达到该档(从高档往低档判定) */
export interface RarityThresholds {
    SR: number;
    SSR: number;
    UR: number;
}

export function clampScore(v: number): number {
    return Math.max(0, Math.min(100, v));
}

/** 加权综合分,权重之和应为 1 */
export function computeComposite(dims: SixDimensions, weights: SixDimensions): number {
    let total = 0;
    for (const key of DIMENSION_KEYS) {
        total += weights[key] * dims[key];
    }
    return Math.round(total * 10) / 10;
}

/** 综合分 → 稀有度 */
export function rarityOf(totalScore: number, thresholds: RarityThresholds): Rarity {
    if (totalScore >= thresholds.UR) return 'UR';
    if (totalScore >= thresholds.SSR) return 'SSR';
    if (totalScore >= thresholds.SR) return 'SR';
    return 'R';
}
