/**
 * 基础包回复计时:每 intervalMs 回复 1 个,上限 cap,离线时间生效。
 * 纯函数,nowMs 由调用方注入,便于测试与离线结算。
 */
import { PACK_REGEN_CONFIG } from '../config';

export interface PackInventory {
    basic: number;
    heart: number;
    fate: number;
    /** 上次回复结算时间戳(毫秒);持有满时无意义,消耗后重置 */
    lastRegenAt: number;
}

export function createInitialInventory(nowMs: number): PackInventory {
    return { basic: PACK_REGEN_CONFIG.cap, heart: 0, fate: 0, lastRegenAt: nowMs };
}

/** 结算回复(含离线时间),返回新对象,不修改入参 */
export function tickRegen(inv: PackInventory, nowMs: number): PackInventory {
    const { intervalMs, cap } = PACK_REGEN_CONFIG;
    const next = { ...inv };
    if (next.basic >= cap) {
        // 满持有期间不计时;从满的时刻重新起算
        next.lastRegenAt = nowMs;
        return next;
    }
    const elapsed = nowMs - next.lastRegenAt;
    if (elapsed < intervalMs) {
        // 时钟回拨保护
        if (elapsed < 0) next.lastRegenAt = nowMs;
        return next;
    }
    const gained = Math.floor(elapsed / intervalMs);
    next.basic = Math.min(cap, next.basic + gained);
    if (next.basic >= cap) {
        next.lastRegenAt = nowMs;
    } else {
        next.lastRegenAt += gained * intervalMs;
    }
    return next;
}

/** 距离下一个基础包回复的剩余毫秒;已满返回 0 */
export function msUntilNextRegen(inv: PackInventory, nowMs: number): number {
    if (inv.basic >= PACK_REGEN_CONFIG.cap) return 0;
    const remain = PACK_REGEN_CONFIG.intervalMs - (nowMs - inv.lastRegenAt);
    return Math.max(0, remain);
}

/** 消耗一个卡包(先结算回复),不足返回 null */
export function consumePack(
    inv: PackInventory,
    pack: 'basic' | 'heart' | 'fate',
    nowMs: number,
): PackInventory | null {
    const settled = pack === 'basic' ? tickRegen(inv, nowMs) : { ...inv };
    if (settled[pack] <= 0) return null;
    settled[pack] -= 1;
    if (pack === 'basic' && settled.basic === PACK_REGEN_CONFIG.cap - 1) {
        // 从满变不满,回复计时从此刻开始
        settled.lastRegenAt = nowMs;
    }
    return settled;
}
