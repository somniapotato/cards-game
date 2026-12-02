import { describe, expect, it } from 'vitest';
import {
    ACHIEVEMENTS,
    claimAchievementRewards,
    evaluateAchievements,
} from '../assets/scripts/core/achievement/achievements';
import { createDefaultSave } from '../assets/scripts/core/save/save';

const NOW = 1_700_000_000_000;

describe('achievement', () => {
    it('成就 id 唯一', () => {
        const ids = ACHIEVEMENTS.map((a) => a.id);
        expect(new Set(ids).size).toBe(ids.length);
    });

    it('新存档无达成成就', () => {
        expect(evaluateAchievements(createDefaultSave(NOW))).toEqual([]);
    });

    it('首抽 SSR 触发 first_ssr 与 first_pull', () => {
        const save = createDefaultSave(NOW);
        save.stats.totalPulls = 1;
        save.stats.byRarity.SSR = 1;
        const ids = evaluateAchievements(save).map((a) => a.id);
        expect(ids).toContain('first_ssr');
        expect(ids).toContain('first_pull');
        expect(ids).not.toContain('first_ur');
    });

    it('累计抽数与职业收集成就', () => {
        const save = createDefaultSave(NOW);
        save.stats.totalPulls = 50;
        for (let i = 0; i < 10; i++) save.stats.byOccupation[`job_${i}`] = 1;
        const ids = evaluateAchievements(save).map((a) => a.id);
        expect(ids).toContain('pulls_10');
        expect(ids).toContain('pulls_50');
        expect(ids).toContain('occupations_10');
        expect(ids).not.toContain('pulls_100');
        expect(ids).not.toContain('occupations_20');
    });

    it('领取奖励发放卡包且不重复解锁', () => {
        const save = createDefaultSave(NOW);
        save.stats.totalPulls = 1;
        save.stats.byRarity.SSR = 1;

        const newly = evaluateAchievements(save);
        const claimed = claimAchievementRewards(save, newly);
        expect(claimed.achievements).toContain('first_ssr');
        expect(claimed.achievements).toContain('first_pull');
        expect(claimed.packs.heart).toBe(1 /* first_pull */ + 2 /* first_ssr */);
        // 原存档不被修改
        expect(save.achievements).toEqual([]);
        expect(save.packs.heart).toBe(0);
        // 已领取的不会再次达成
        expect(evaluateAchievements(claimed).map((a) => a.id)).not.toContain('first_ssr');
    });
});
