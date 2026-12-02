import { describe, expect, it } from 'vitest';
import { PACK_CONFIGS, PACK_REGEN_CONFIG } from '../assets/scripts/core/config';
import { drawCard, getPackProbabilityTable } from '../assets/scripts/core/gacha/packs';
import {
    consumePack,
    createInitialInventory,
    msUntilNextRegen,
    tickRegen,
} from '../assets/scripts/core/gacha/regen';
import { generatePerson } from '../assets/scripts/core/generator/person';
import { mulberry32, type Rng } from '../assets/scripts/core/generator/rng';
import { RARITY_ORDER, rarityRank } from '../assets/scripts/core/scoring/score';

describe('gacha: 抽取下限约束', () => {
    it('心动包不会出现 R', () => {
        const rng = mulberry32(2024);
        for (let i = 0; i < 200; i++) {
            const { card } = drawCard('heart', rng);
            expect(rarityRank(card.rarity)).toBeGreaterThanOrEqual(rarityRank('SR'));
        }
    });

    it('命中注定包不会出现 R/SR', () => {
        const rng = mulberry32(777);
        for (let i = 0; i < 100; i++) {
            const { card } = drawCard('fate', rng);
            expect(rarityRank(card.rarity)).toBeGreaterThanOrEqual(rarityRank('SSR'));
        }
    });

    it('任意 seed 序列抽取结果稀有度均不低于下限', () => {
        for (const type of ['basic', 'heart', 'fate'] as const) {
            const floorRank = rarityRank(PACK_CONFIGS[type].floor);
            for (let s = 1; s <= 20; s++) {
                const rng = mulberry32(s * 7919);
                for (let i = 0; i < 50; i++) {
                    const { card } = drawCard(type, rng);
                    expect(rarityRank(card.rarity)).toBeGreaterThanOrEqual(floorRank);
                }
            }
        }
    });

    it('严格保底:前 600 次重采样全部低于下限时仍不返回低于下限的卡', () => {
        // 构造对抗 rng:前 600 次返回生成 R 卡的 seed,第 601 次返回 SR+ 的 seed
        const rSeeds: number[] = [];
        let srSeed = -1;
        for (let s = 1; rSeeds.length < 600 || srSeed < 0; s++) {
            const rarity = generatePerson(s).rarity;
            if (rarity === 'R' && rSeeds.length < 600) rSeeds.push(s);
            else if (rarity !== 'R' && srSeed < 0) srSeed = s;
        }
        const seq = [...rSeeds, srSeed];
        let i = 0;
        // drawCard 取 seed = floor(rng() * 0x7fffffff),+0.5 抵消浮点误差
        const rng: Rng = () => (seq[i++] + 0.5) / 0x7fffffff;

        const result = drawCard('heart', rng);
        expect(result.attempts).toBe(601);
        expect(rarityRank(result.card.rarity)).toBeGreaterThanOrEqual(rarityRank('SR'));
        // 稀有度与分数自洽,且 card 与 seed 重放完全一致
        expect(result.card).toEqual(generatePerson(result.seed));
    });

    it('同 rng 序列抽取结果确定', () => {
        const a = drawCard('basic', mulberry32(5));
        const b = drawCard('basic', mulberry32(5));
        expect(a.card).toEqual(b.card);
    });

    it('抽取结果与 seed 重放一致(收藏存档可重放)', () => {
        const rng = mulberry32(99);
        for (const type of ['basic', 'heart', 'fate'] as const) {
            const { card, seed } = drawCard(type, rng);
            expect(card).toEqual(generatePerson(seed));
        }
    });
});

describe('gacha: 概率公示表(同一配置源)', () => {
    it('每包概率表和为 1,下限以下概率为 0', () => {
        for (const type of ['basic', 'heart', 'fate'] as const) {
            const table = getPackProbabilityTable(type);
            const sum = RARITY_ORDER.reduce((acc, r) => acc + table[r], 0);
            expect(sum).toBeCloseTo(1, 10);
            const floorRank = rarityRank(PACK_CONFIGS[type].floor);
            for (const r of RARITY_ORDER) {
                if (rarityRank(r) < floorRank) expect(table[r]).toBe(0);
                else expect(table[r]).toBeGreaterThan(0);
            }
        }
    });
});

describe('gacha: 回复计时', () => {
    const t0 = 1_700_000_000_000;
    const interval = PACK_REGEN_CONFIG.intervalMs;

    it('初始满包(5 个)', () => {
        const inv = createInitialInventory(t0);
        expect(inv.basic).toBe(PACK_REGEN_CONFIG.cap);
        expect(msUntilNextRegen(inv, t0)).toBe(0);
    });

    it('消耗后按间隔回复,边界前不回复', () => {
        let inv = createInitialInventory(t0);
        inv = consumePack(inv, 'basic', t0)!;
        expect(inv.basic).toBe(4);
        expect(msUntilNextRegen(inv, t0)).toBe(interval);

        // 差 1ms 不回复
        const before = tickRegen(inv, t0 + interval - 1);
        expect(before.basic).toBe(4);
        // 恰好到点回复 1 个
        const at = tickRegen(inv, t0 + interval);
        expect(at.basic).toBe(5);
        // 且不超过上限
        const after = tickRegen(inv, t0 + interval * 10);
        expect(after.basic).toBe(5);
    });

    it('离线时间生效:离线 2 小时回复 4 个(不超过上限)', () => {
        let inv = createInitialInventory(t0);
        for (let i = 0; i < 5; i++) inv = consumePack(inv, 'basic', t0)!;
        expect(inv.basic).toBe(0);
        const settled = tickRegen(inv, t0 + 2 * 60 * 60 * 1000);
        expect(settled.basic).toBe(4);
        // 剩余计时指向下一档
        expect(msUntilNextRegen(settled, t0 + 2 * 60 * 60 * 1000)).toBe(interval);
    });

    it('离线超长时间封顶在上限', () => {
        let inv = createInitialInventory(t0);
        for (let i = 0; i < 5; i++) inv = consumePack(inv, 'basic', t0)!;
        const settled = tickRegen(inv, t0 + 24 * 60 * 60 * 1000);
        expect(settled.basic).toBe(PACK_REGEN_CONFIG.cap);
    });

    it('满包时消耗,计时从消耗时刻重新起算', () => {
        const inv = createInitialInventory(t0);
        const spent = consumePack(inv, 'basic', t0 + 60_000)!;
        expect(spent.basic).toBe(4);
        expect(msUntilNextRegen(spent, t0 + 60_000)).toBe(interval);
    });

    it('卡包不足返回 null;高级包不占用回复逻辑', () => {
        let inv = createInitialInventory(t0);
        inv = { ...inv, heart: 1 };
        expect(consumePack(inv, 'fate', t0)).toBeNull();
        const after = consumePack(inv, 'heart', t0)!;
        expect(after.heart).toBe(0);
    });

    it('时钟回拨不产生负回复', () => {
        let inv = createInitialInventory(t0);
        inv = consumePack(inv, 'basic', t0)!;
        const rewound = tickRegen(inv, t0 - 60_000);
        expect(rewound.basic).toBe(4);
    });
});
