/**
 * 存档模型 v1:序列化 / 反序列化 / 版本迁移钩子。
 * 卡片只存 seed + genVersion,展示时由生成器确定性重放。
 */
import { createInitialInventory, type PackInventory } from '../gacha/regen';
import type { Rarity } from '../scoring/score';

export const SAVE_VERSION = 1;

export interface CollectionEntry {
    id: string;
    seed: number;
    genVersion: number;
    favorite: boolean;
    obtainedAt: number;
}

export interface SaveStats {
    totalPulls: number;
    byRarity: Record<Rarity, number>;
    byOccupation: Record<string, number>;
}

export interface SaveData {
    version: number;
    packs: PackInventory;
    collection: CollectionEntry[];
    stats: SaveStats;
    achievements: string[];
}

export function createDefaultSave(nowMs: number): SaveData {
    return {
        version: SAVE_VERSION,
        packs: createInitialInventory(nowMs),
        collection: [],
        stats: {
            totalPulls: 0,
            byRarity: { R: 0, SR: 0, SSR: 0, UR: 0 },
            byOccupation: {},
        },
        achievements: [],
    };
}

export function serializeSave(save: SaveData): string {
    return JSON.stringify(save);
}

/**
 * 版本迁移钩子:key 为"源版本",函数将该版本存档升级到下一版本。
 * 未来新增版本时在此追加,如 1: migrateV1ToV2。
 */
export const MIGRATIONS: Record<number, (raw: Record<string, unknown>) => Record<string, unknown>> =
    {};

function isRecord(v: unknown): v is Record<string, unknown> {
    return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function isFiniteNumber(v: unknown): v is number {
    return typeof v === 'number' && Number.isFinite(v);
}

/**
 * 归一化收藏列表:
 * - 坏条目(缺 seed/genVersion)直接过滤;
 * - id 缺失时由 seed 派生兜底(`seed-<seed>`),重复 id 追加序号,保证图鉴侧 id 唯一可用;
 * - obtainedAt / favorite 缺失时回退 0 / false。
 */
function normalizeCollection(raw: unknown): CollectionEntry[] {
    if (!Array.isArray(raw)) return [];
    const usedIds = new Set<string>();
    const entries: CollectionEntry[] = [];
    for (const e of raw) {
        if (!isRecord(e)) continue;
        if (!isFiniteNumber(e.seed) || !isFiniteNumber(e.genVersion)) continue;
        const baseId = typeof e.id === 'string' && e.id.length > 0 ? e.id : `seed-${e.seed}`;
        let id = baseId;
        for (let n = 2; usedIds.has(id); n++) {
            id = `${baseId}-${n}`;
        }
        usedIds.add(id);
        entries.push({
            id,
            seed: e.seed,
            genVersion: e.genVersion,
            favorite: e.favorite === true,
            obtainedAt: isFiniteNumber(e.obtainedAt) ? e.obtainedAt : 0,
        });
    }
    return entries;
}

/** 用默认值补齐缺失字段(宽容反序列化,坏字段回退默认) */
function normalize(raw: Record<string, unknown>, nowMs: number): SaveData {
    const defaults = createDefaultSave(nowMs);
    const packs = isRecord(raw.packs) ? raw.packs : {};
    const stats = isRecord(raw.stats) ? raw.stats : {};
    const byRarity = isRecord(stats.byRarity) ? stats.byRarity : {};
    const byOccupation = isRecord(stats.byOccupation) ? stats.byOccupation : {};

    const num = (v: unknown, fallback: number): number =>
        typeof v === 'number' && Number.isFinite(v) ? v : fallback;

    return {
        version: SAVE_VERSION,
        packs: {
            basic: num(packs.basic, defaults.packs.basic),
            heart: num(packs.heart, defaults.packs.heart),
            fate: num(packs.fate, defaults.packs.fate),
            lastRegenAt: num(packs.lastRegenAt, defaults.packs.lastRegenAt),
        },
        collection: normalizeCollection(raw.collection),
        stats: {
            totalPulls: num(stats.totalPulls, 0),
            byRarity: {
                R: num(byRarity.R, 0),
                SR: num(byRarity.SR, 0),
                SSR: num(byRarity.SSR, 0),
                UR: num(byRarity.UR, 0),
            },
            byOccupation: Object.fromEntries(
                Object.entries(byOccupation).filter(([, v]) => typeof v === 'number'),
            ) as Record<string, number>,
        },
        achievements: Array.isArray(raw.achievements)
            ? raw.achievements.filter((a): a is string => typeof a === 'string')
            : [],
    };
}

/**
 * 反序列化 + 版本迁移。版本高于当前(未来存档)抛错;低版本走迁移钩子。
 */
export function deserializeSave(json: string, nowMs: number = Date.now()): SaveData {
    let raw: unknown;
    try {
        raw = JSON.parse(json);
    } catch {
        throw new Error('save data is not valid JSON');
    }
    if (!isRecord(raw)) {
        throw new Error('save data is not an object');
    }
    let version = typeof raw.version === 'number' ? raw.version : 0;
    if (version > SAVE_VERSION) {
        throw new Error(`save version ${version} is newer than supported ${SAVE_VERSION}`);
    }
    let data: Record<string, unknown> = raw;
    while (version < SAVE_VERSION) {
        const migrate = MIGRATIONS[version];
        if (!migrate) {
            throw new Error(`no migration path from save version ${version}`);
        }
        data = migrate(data);
        version += 1;
    }
    return normalize(data, nowMs);
}
