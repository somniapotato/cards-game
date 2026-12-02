/**
 * 成就定义与判定:奖励高级卡包。
 * 判定为纯函数;达成后由 game 层把 id 写入 save.achievements 并发放奖励。
 */
import type { PackType } from '../config';
import type { SaveData } from '../save/save';

export interface AchievementReward {
    pack: PackType;
    count: number;
}

export interface AchievementProgress {
    current: number;
    target: number;
}

export interface AchievementDef {
    id: string;
    name: string;
    description: string;
    reward: AchievementReward;
    condition: (save: SaveData) => boolean;
    /** 进度展示(成就页用),current 达到 target 即视为可领取 */
    progress: (save: SaveData) => AchievementProgress;
}

function rarityCount(save: SaveData, rarity: 'R' | 'SR' | 'SSR' | 'UR'): number {
    return save.stats.byRarity[rarity] ?? 0;
}

function countProgress(current: number, target: number): AchievementProgress {
    return { current: Math.min(current, target), target };
}

export const ACHIEVEMENTS: readonly AchievementDef[] = [
    {
        id: 'first_pull',
        name: '千里姻缘第一抽',
        description: '完成第一次抽取',
        reward: { pack: 'heart', count: 1 },
        condition: (s) => s.stats.totalPulls >= 1,
        progress: (s) => countProgress(s.stats.totalPulls, 1),
    },
    {
        id: 'first_sr',
        name: '初见心动',
        description: '获得第一张 SR 卡',
        reward: { pack: 'heart', count: 1 },
        condition: (s) => rarityCount(s, 'SR') >= 1,
        progress: (s) => countProgress(rarityCount(s, 'SR'), 1),
    },
    {
        id: 'first_ssr',
        name: '天选之人',
        description: '获得第一张 SSR 卡',
        reward: { pack: 'heart', count: 2 },
        condition: (s) => rarityCount(s, 'SSR') >= 1,
        progress: (s) => countProgress(rarityCount(s, 'SSR'), 1),
    },
    {
        id: 'first_ur',
        name: '千亿挑一',
        description: '获得第一张 UR 卡',
        reward: { pack: 'fate', count: 1 },
        condition: (s) => rarityCount(s, 'UR') >= 1,
        progress: (s) => countProgress(rarityCount(s, 'UR'), 1),
    },
    {
        id: 'pulls_10',
        name: '小试牛刀',
        description: '累计抽取 10 次',
        reward: { pack: 'heart', count: 1 },
        condition: (s) => s.stats.totalPulls >= 10,
        progress: (s) => countProgress(s.stats.totalPulls, 10),
    },
    {
        id: 'pulls_50',
        name: '相亲市场常客',
        description: '累计抽取 50 次',
        reward: { pack: 'fate', count: 1 },
        condition: (s) => s.stats.totalPulls >= 50,
        progress: (s) => countProgress(s.stats.totalPulls, 50),
    },
    {
        id: 'pulls_100',
        name: '阅人无数',
        description: '累计抽取 100 次',
        reward: { pack: 'fate', count: 2 },
        condition: (s) => s.stats.totalPulls >= 100,
        progress: (s) => countProgress(s.stats.totalPulls, 100),
    },
    {
        id: 'occupations_10',
        name: '三百六十行(十)',
        description: '收集 10 种不同职业',
        reward: { pack: 'heart', count: 2 },
        condition: (s) => Object.keys(s.stats.byOccupation).length >= 10,
        progress: (s) => countProgress(Object.keys(s.stats.byOccupation).length, 10),
    },
    {
        id: 'occupations_20',
        name: '行行出状元',
        description: '收集 20 种不同职业',
        reward: { pack: 'fate', count: 1 },
        condition: (s) => Object.keys(s.stats.byOccupation).length >= 20,
        progress: (s) => countProgress(Object.keys(s.stats.byOccupation).length, 20),
    },
    {
        id: 'collector_20',
        name: '小小图鉴家',
        description: '图鉴收藏达到 20 张',
        reward: { pack: 'heart', count: 1 },
        condition: (s) => s.collection.length >= 20,
        progress: (s) => countProgress(s.collection.length, 20),
    },
];

/** 返回新达成且尚未领取的成就 */
export function evaluateAchievements(save: SaveData): AchievementDef[] {
    const unlocked = new Set(save.achievements);
    return ACHIEVEMENTS.filter((a) => !unlocked.has(a.id) && a.condition(save));
}

/** 领取成就奖励:写入成就 id 并发放卡包,返回新存档(不修改入参) */
export function claimAchievementRewards(save: SaveData, defs: readonly AchievementDef[]): SaveData {
    const next: SaveData = {
        ...save,
        packs: { ...save.packs },
        achievements: [...save.achievements],
    };
    for (const def of defs) {
        if (next.achievements.includes(def.id)) continue;
        next.achievements.push(def.id);
        next.packs[def.reward.pack] += def.reward.count;
    }
    return next;
}
