import { describe, expect, it } from 'vitest';
import { generatePerson } from '../assets/scripts/core/generator/person';
import {
    createDefaultSave,
    deserializeSave,
    MIGRATIONS,
    SAVE_VERSION,
    serializeSave,
    type SaveData,
} from '../assets/scripts/core/save/save';

const NOW = 1_700_000_000_000;

describe('save: 序列化往返', () => {
    it('默认存档 round-trip 一致', () => {
        const save = createDefaultSave(NOW);
        const restored = deserializeSave(serializeSave(save), NOW);
        expect(restored).toEqual(save);
    });

    it('含收藏/统计的存档 round-trip 一致', () => {
        const save = createDefaultSave(NOW);
        const card = generatePerson(20240601);
        save.collection.push({
            id: 'c1',
            seed: card.seed,
            genVersion: card.genVersion,
            favorite: true,
            obtainedAt: NOW,
        });
        save.stats.totalPulls = 42;
        save.stats.byRarity.SR = 9;
        save.stats.byOccupation[card.occupationId] = 3;
        save.achievements.push('first_pull');
        save.packs.basic = 2;
        save.packs.heart = 1;

        const restored = deserializeSave(serializeSave(save), NOW);
        expect(restored).toEqual(save);
    });

    it('卡片可通过 seed 重放还原', () => {
        const card = generatePerson(31415926);
        const save = createDefaultSave(NOW);
        save.collection.push({
            id: 'c1',
            seed: card.seed,
            genVersion: card.genVersion,
            favorite: false,
            obtainedAt: NOW,
        });
        const restored = deserializeSave(serializeSave(save), NOW);
        const replayed = generatePerson(restored.collection[0].seed, restored.collection[0].genVersion);
        expect(replayed).toEqual(card);
    });
});

describe('save: 容错与迁移', () => {
    it('非法 JSON 抛错', () => {
        expect(() => deserializeSave('not json', NOW)).toThrow();
        expect(() => deserializeSave('[1,2]', NOW)).toThrow();
    });

    it('未来版本抛错', () => {
        const save = createDefaultSave(NOW);
        save.version = SAVE_VERSION + 1;
        expect(() => deserializeSave(serializeSave(save), NOW)).toThrow(/newer/);
    });

    it('缺失字段用默认值补齐', () => {
        const restored = deserializeSave('{"version":1,"stats":{"totalPulls":7}}', NOW);
        expect(restored.stats.totalPulls).toBe(7);
        expect(restored.packs.basic).toBe(5);
        expect(restored.collection).toEqual([]);
        expect(restored.achievements).toEqual([]);
    });

    it('迁移钩子:低版本存档按序升级', () => {
        MIGRATIONS[0] = (raw) => ({ ...raw, version: 1, stats: { totalPulls: 99 } });
        try {
            const restored = deserializeSave('{"version":0}', NOW);
            expect(restored.version).toBe(SAVE_VERSION);
            expect(restored.stats.totalPulls).toBe(99);
        } finally {
            delete MIGRATIONS[0];
        }
    });

    it('无迁移路径时抛错', () => {
        expect(() => deserializeSave('{"version":0}', NOW)).toThrow(/no migration/);
    });

    it('收藏条目缺 id/obtainedAt 时兜底:id 由 seed 派生、obtainedAt 置 0', () => {
        const raw = {
            version: 1,
            collection: [
                { seed: 111, genVersion: 1, favorite: true },
                { seed: 222, genVersion: 1, obtainedAt: 12345 },
            ],
        };
        const restored = deserializeSave(JSON.stringify(raw), NOW);
        expect(restored.collection).toEqual([
            { id: 'seed-111', seed: 111, genVersion: 1, favorite: true, obtainedAt: 0 },
            { id: 'seed-222', seed: 222, genVersion: 1, favorite: false, obtainedAt: 12345 },
        ]);
    });

    it('收藏条目 id 冲突/缺失时去重,保证 id 唯一', () => {
        const raw = {
            version: 1,
            collection: [
                { seed: 111, genVersion: 1 },
                { seed: 111, genVersion: 1 },
                { id: 'seed-111', seed: 333, genVersion: 1 },
                { id: '', seed: 444, genVersion: 1 },
            ],
        };
        const restored = deserializeSave(JSON.stringify(raw), NOW);
        const ids = restored.collection.map((e) => e.id);
        expect(new Set(ids).size).toBe(ids.length);
        expect(restored.collection).toHaveLength(4);
    });

    it('坏收藏条目被过滤,缺 seed/genVersion 不进入图鉴', () => {
        const raw = {
            version: 1,
            collection: [
                null,
                'garbage',
                { id: 'no-seed', genVersion: 1 },
                { id: 'no-version', seed: 5 },
                { id: 'ok', seed: 7, genVersion: 1 },
            ],
        };
        const restored = deserializeSave(JSON.stringify(raw), NOW);
        expect(restored.collection).toEqual([
            { id: 'ok', seed: 7, genVersion: 1, favorite: false, obtainedAt: 0 },
        ]);
    });
});
