/**
 * 六维评分与稀有度映射(纯函数,数值配置见 core/config.ts)。
 */

/** 稀有度,从低到高 */
export type Rarity = 'R' | 'SR' | 'SSR' | 'UR';

export const RARITY_ORDER: readonly Rarity[] = ['R', 'SR', 'SSR', 'UR'];

export function rarityRank(r: Rarity): number {
    return RARITY_ORDER.indexOf(r);
}

/** 六个评价维度,各 0-100 */
export interface SixDimensions {
    /** 外在:颜值/身高 */
    appearance: number;
    /** 经济:收入/房车 */
    economy: number;
    /** 背景:学历/职业/家庭 */
    background: number;
    /** 性格:标签/爱好 */
    personality: number;
    /** 生活:作息/烟酒/做饭 */
    life: number;
    /** 情感:恋爱史/婚史 */
    emotion: number;
}

export const DIMENSION_KEYS: readonly (keyof SixDimensions)[] = [
    'appearance',
    'economy',
    'background',
    'personality',
    'life',
    'emotion',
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
