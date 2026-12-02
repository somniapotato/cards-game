/**
 * 游戏状态单例:持有存档,封装抽取/收藏/成就/回复计时,操作后持久化。
 * 所有核心计算走 core 纯函数,本类只做编排与落盘。
 */
import { ACHIEVEMENTS, claimAchievementRewards, evaluateAchievements, type AchievementDef } from '../core/achievement/achievements';
import { GEN_VERSION, type PackType } from '../core/config';
import { drawCard } from '../core/gacha/packs';
import { consumePack, msUntilNextRegen, tickRegen } from '../core/gacha/regen';
import { generatePerson, type PersonCard } from '../core/generator/person';
import { mulberry32, type Rng } from '../core/generator/rng';
import {
    createDefaultSave,
    deserializeSave,
    serializeSave,
    type CollectionEntry,
    type SaveData,
} from '../core/save/save';
import type { IPlatform } from '../platform/IPlatform';

const SAVE_KEY = 'qianyi_save_v1';

export interface DrawOutcome {
    entry: CollectionEntry;
    card: PersonCard;
    packType: PackType;
    /** 本次抽取后新达成(未领取)的成就 */
    newAchievements: AchievementDef[];
}

export class GameState {
    private rng: Rng;
    private idCounter = 0;
    /** 本次会话已提示过的成就(避免每次抽取重复 Toast;重启后未领取会再提示一次) */
    private readonly notifiedAchievements = new Set<string>();

    private constructor(
        readonly platform: IPlatform,
        private saveData: SaveData,
        sessionSeed: number,
    ) {
        this.rng = mulberry32(sessionSeed);
    }

    /** 启动加载:读档(坏档回退默认)→ 结算离线回复计时 → 落盘 */
    static load(platform: IPlatform, nowMs: number = Date.now()): GameState {
        const raw = platform.storage.getItem(SAVE_KEY);
        let save: SaveData | null = null;
        if (raw !== null) {
            try {
                save = deserializeSave(raw, nowMs);
            } catch {
                save = null; // 坏档回退默认
            }
        }
        if (!save) save = createDefaultSave(nowMs);
        const sessionSeed = (nowMs ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0;
        const state = new GameState(platform, save, sessionSeed);
        state.tick(nowMs);
        return state;
    }

    get save(): SaveData {
        return this.saveData;
    }

    persist(): void {
        this.platform.storage.setItem(SAVE_KEY, serializeSave(this.saveData));
    }

    /** 结算基础包回复(含离线时间),返回数量是否变化 */
    tick(nowMs: number = Date.now()): boolean {
        const before = this.saveData.packs.basic;
        this.saveData.packs = tickRegen(this.saveData.packs, nowMs);
        if (this.saveData.packs.basic !== before) {
            this.persist();
            return true;
        }
        return false;
    }

    /** 距下一个基础包回复的毫秒数;已满返回 0 */
    msUntilNextBasic(nowMs: number = Date.now()): number {
        return msUntilNextRegen(this.saveData.packs, nowMs);
    }

    /** 抽一包:扣包 → 抽取 → 入图鉴 → 统计 → 成就判定 → 落盘;卡不足返回 null */
    draw(packType: PackType, nowMs: number = Date.now()): DrawOutcome | null {
        const consumed = consumePack(this.saveData.packs, packType, nowMs);
        if (!consumed) return null;
        this.saveData.packs = consumed;

        const result = drawCard(packType, this.rng);
        const card = result.card;
        const entry: CollectionEntry = {
            id: this.nextEntryId(nowMs),
            seed: result.seed,
            genVersion: GEN_VERSION,
            favorite: false,
            obtainedAt: nowMs,
        };
        this.saveData.collection.push(entry);

        const stats = this.saveData.stats;
        stats.totalPulls += 1;
        stats.byRarity[card.rarity] += 1;
        stats.byOccupation[card.occupationId] = (stats.byOccupation[card.occupationId] ?? 0) + 1;

        const newAchievements = this.claimable().filter(
            (a) => !this.notifiedAchievements.has(a.id),
        );
        for (const a of newAchievements) this.notifiedAchievements.add(a.id);
        this.persist();
        return { entry, card, packType, newAchievements };
    }

    /** 由 seed 重放卡片(图鉴/详情展示用) */
    cardOf(entry: CollectionEntry): PersonCard {
        return generatePerson(entry.seed, entry.genVersion);
    }

    findEntry(entryId: string): CollectionEntry | null {
        return this.saveData.collection.find((e) => e.id === entryId) ?? null;
    }

    /** 切换收藏状态,返回新状态;条目不存在返回 null */
    toggleFavorite(entryId: string): boolean | null {
        const entry = this.findEntry(entryId);
        if (!entry) return null;
        entry.favorite = !entry.favorite;
        this.persist();
        return entry.favorite;
    }

    /** 已达成但未领取的成就 */
    claimable(): AchievementDef[] {
        return evaluateAchievements(this.saveData);
    }

    /** 领取成就奖励(只发未领取的),返回实际领取的成就 */
    claim(defs: readonly AchievementDef[]): AchievementDef[] {
        const before = new Set(this.saveData.achievements);
        const fresh = defs.filter((d) => !before.has(d.id) && d.condition(this.saveData));
        if (fresh.length === 0) return [];
        this.saveData = claimAchievementRewards(this.saveData, fresh);
        this.persist();
        return fresh;
    }

    /** 全部成就定义(成就页列表用) */
    allAchievements(): readonly AchievementDef[] {
        return ACHIEVEMENTS;
    }

    private nextEntryId(nowMs: number): string {
        this.idCounter += 1;
        return `e${nowMs.toString(36)}-${this.idCounter.toString(36)}`;
    }
}
