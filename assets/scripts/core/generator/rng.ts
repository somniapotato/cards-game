/**
 * seed 驱动的确定性随机工具(mulberry32)。
 * 同 seed 序列完全一致,是"卡片存 seed 重放"的基础。
 */

export type Rng = () => number;

/** mulberry32:返回 [0, 1) 均匀分布 */
export function mulberry32(seed: number): Rng {
    let a = seed >>> 0;
    return function () {
        a |= 0;
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

/** [min, max] 闭区间整数 */
export function randInt(rng: Rng, min: number, max: number): number {
    return min + Math.floor(rng() * (max - min + 1));
}

/** 均匀抽取一个元素 */
export function pick<T>(rng: Rng, arr: readonly T[]): T {
    return arr[Math.floor(rng() * arr.length)];
}

/** 按权重抽取 */
export function weightedPick<T>(rng: Rng, items: readonly T[], weightOf: (item: T) => number): T {
    let total = 0;
    for (const item of items) total += weightOf(item);
    let roll = rng() * total;
    for (const item of items) {
        roll -= weightOf(item);
        if (roll < 0) return item;
    }
    return items[items.length - 1];
}

/** 不放回抽样 n 个(不修改原数组) */
export function sampleN<T>(rng: Rng, arr: readonly T[], n: number): T[] {
    const copy = arr.slice();
    const count = Math.min(n, copy.length);
    for (let i = 0; i < count; i++) {
        const j = i + Math.floor(rng() * (copy.length - i));
        const tmp = copy[i];
        copy[i] = copy[j];
        copy[j] = tmp;
    }
    return copy.slice(0, count);
}

/**
 * 近似标准正态:三个均匀分布之和,均值 0、标准差 1。
 * (sum - 1.5) / 0.5
 */
export function randNormalish(rng: Rng): number {
    return (rng() + rng() + rng() - 1.5) / 0.5;
}
