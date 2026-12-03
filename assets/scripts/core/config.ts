/**
 * 全局可调数值配置(单一事实源)。
 *
 * 权重 / 稀有度阈值 / 卡包概率 / 回复计时全部集中在此,
 * 概率公示页与抽取逻辑读取同一份配置,保证数据一致。
 */
import type { Rarity, RarityThresholds, SixDimensions } from './scoring/score';

/** 生成器版本:生成逻辑变更时递增,存档按 genVersion 重放 */
export const GEN_VERSION = 2;

/** 六维权重(和为 1;2026-12-03 甲方口径:外形/资产/收入/学历/性格/家庭背景) */
export const SCORING_WEIGHTS: SixDimensions = {
    appearance: 0.20,
    assets: 0.20,
    income: 0.15,
    education: 0.15,
    personality: 0.15,
    family: 0.15,
};

/**
 * 稀有度阈值(由 scripts/simulate.ts 十万次抽样校准)。
 * 目标分布:R ≈ 70% / SR ≈ 22% / SSR ≈ 6% / UR ≈ 1%(各档 ±1.5pp)
 */
export const RARITY_THRESHOLDS: RarityThresholds = {
    SR: 55.7,
    SSR: 62.9,
    UR: 70.3,
};

/** 基础包稀有度概率(校准后的实际分布,概率公示数据源;和为 1) */
export const RARITY_BASE_PROBABILITY: Record<Rarity, number> = {
    R: 0.693,
    SR: 0.225,
    SSR: 0.072,
    UR: 0.01,
};

/** 卡包类型 */
export type PackType = 'basic' | 'heart' | 'fate';

export interface PackConfig {
    type: PackType;
    name: string;
    /** 稀有度下限 */
    floor: Rarity;
    description: string;
}

export const PACK_CONFIGS: Record<PackType, PackConfig> = {
    basic: {
        type: 'basic',
        name: '基础包',
        floor: 'R',
        description: '每 30 分钟回复 1 个,上限 5 个',
    },
    heart: {
        type: 'heart',
        name: '心动包',
        floor: 'SR',
        description: 'SR 起步,成就奖励获得',
    },
    fate: {
        type: 'fate',
        name: '命中注定包',
        floor: 'SSR',
        description: 'SSR 起步,高难成就奖励获得',
    },
};

/** 基础包回复计时配置 */
export const PACK_REGEN_CONFIG = {
    /** 回复间隔(毫秒) */
    intervalMs: 30 * 60 * 1000,
    /** 持有上限 */
    cap: 5,
};
