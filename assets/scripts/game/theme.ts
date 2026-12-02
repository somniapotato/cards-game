/**
 * 视觉主题:设计分辨率、色板、稀有度配色。
 * 颜色以 0xRRGGBB 数字集中管理,用时经 col() 生成 Color(避免共享可变实例)。
 */
import { Color } from 'cc';
import type { Rarity } from '../core/scoring/score';

export const DESIGN_WIDTH = 750;
export const DESIGN_HEIGHT = 1334;

export const HEX = {
    bg: 0x161823,
    panel: 0x252840,
    panelLight: 0x323659,
    line: 0x3d4166,
    primary: 0xff6b9d,
    primaryDark: 0xd44d7e,
    gold: 0xffd166,
    text: 0xf5f6fa,
    textDim: 0x9aa0b4,
    disabled: 0x4a4e6d,
    good: 0x6bcb77,
} as const;

/** 稀有度配色(边框/徽标/光效) */
export const RARITY_HEX: Record<Rarity, number> = {
    R: 0x8e9aaf,
    SR: 0x5b8cff,
    SSR: 0xffb84d,
    UR: 0xff4d6d,
};

/** 由 0xRRGGBB 生成 Color */
export function col(hex: number, alpha = 255): Color {
    return new Color((hex >> 16) & 0xff, (hex >> 8) & 0xff, hex & 0xff, alpha);
}

/** 常用字号 */
export const FONT = {
    title: 52,
    header: 40,
    body: 30,
    small: 24,
    tiny: 20,
} as const;
