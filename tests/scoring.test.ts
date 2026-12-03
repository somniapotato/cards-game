import { describe, expect, it } from 'vitest';
import { RARITY_BASE_PROBABILITY, RARITY_THRESHOLDS, SCORING_WEIGHTS } from '../assets/scripts/core/config';
import {
    computeComposite,
    DIMENSION_KEYS,
    rarityOf,
    rarityRank,
    type SixDimensions,
} from '../assets/scripts/core/scoring/score';

describe('scoring', () => {
    it('六维权重之和为 1', () => {
        const sum = DIMENSION_KEYS.reduce((acc, k) => acc + SCORING_WEIGHTS[k], 0);
        expect(sum).toBeCloseTo(1, 10);
    });

    it('基础概率之和为 1,且为金字塔分布', () => {
        const sum = Object.values(RARITY_BASE_PROBABILITY).reduce((a, b) => a + b, 0);
        expect(sum).toBeCloseTo(1, 10);
        expect(RARITY_BASE_PROBABILITY.R).toBeGreaterThan(RARITY_BASE_PROBABILITY.SR);
        expect(RARITY_BASE_PROBABILITY.SR).toBeGreaterThan(RARITY_BASE_PROBABILITY.SSR);
        expect(RARITY_BASE_PROBABILITY.SSR).toBeGreaterThan(RARITY_BASE_PROBABILITY.UR);
    });

    it('综合分为加权和', () => {
        const dims: SixDimensions = {
            appearance: 100,
            assets: 0,
            income: 0,
            education: 0,
            personality: 0,
            family: 0,
        };
        expect(computeComposite(dims, SCORING_WEIGHTS)).toBeCloseTo(20, 5);
    });

    it('六维 key 为新口径(外形/资产/收入/学历/性格/家庭背景)', () => {
        expect([...DIMENSION_KEYS]).toEqual([
            'appearance',
            'assets',
            'income',
            'education',
            'personality',
            'family',
        ]);
        expect(SCORING_WEIGHTS).toEqual({
            appearance: 0.20,
            assets: 0.20,
            income: 0.15,
            education: 0.15,
            personality: 0.15,
            family: 0.15,
        });
    });

    it('稀有度阈值边界(>= 阈值进档)', () => {
        const t = RARITY_THRESHOLDS;
        expect(rarityOf(t.SR - 0.1, t)).toBe('R');
        expect(rarityOf(t.SR, t)).toBe('SR');
        expect(rarityOf(t.SSR - 0.1, t)).toBe('SR');
        expect(rarityOf(t.SSR, t)).toBe('SSR');
        expect(rarityOf(t.UR, t)).toBe('UR');
        expect(rarityOf(100, t)).toBe('UR');
    });

    it('稀有度排序', () => {
        expect(rarityRank('R')).toBeLessThan(rarityRank('SR'));
        expect(rarityRank('SR')).toBeLessThan(rarityRank('SSR'));
        expect(rarityRank('SSR')).toBeLessThan(rarityRank('UR'));
    });
});
