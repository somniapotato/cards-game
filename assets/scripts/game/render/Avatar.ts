/**
 * 程序化扁平风头像:Graphics 部件组合,seed 驱动,零贴图。
 * 使用独立的派生随机流(seed 哈希),与人物生成器管线互不影响,
 * 同 seed 头像恒定,不同 seed 组合不同。
 */
import { Graphics, Node } from 'cc';
import type { Gender } from '../../core/generator/person';
import { mulberry32, pick, type Rng } from '../../core/generator/rng';
import { col } from '../theme';
import { createUINode } from '../widgets/ui';

const SKIN_TONES = [0xffdcc0, 0xf6c9a0, 0xe8b088, 0xd29a6e, 0xffd0c2];
const HAIR_COLORS = [0x2b2b33, 0x4a3728, 0x6b4a2f, 0x8c8c96, 0x3d3d5c, 0x1f1f24];
const CLOTH_COLORS = [0xff6b9d, 0x5b8cff, 0x6bcb77, 0xffb84d, 0xb565d8, 0x4ecdc4, 0xe05d5d];
const BG_COLORS = [0x3d4166, 0x44507a, 0x3a5a78, 0x5a4a72, 0x4a5d5a, 0x6b5064];

function avatarRng(seed: number): Rng {
    // 与生成器流隔离的派生 seed
    return mulberry32(((seed ^ 0x9e3779b9) * 2654435761) >>> 0);
}

/** 折线近似圆弧(避免 arc 顺/逆时针语义歧义):从 fromDeg 到 toDeg 沿圆采样 */
function strokeArcPolyline(
    g: Graphics,
    cx: number,
    cy: number,
    radius: number,
    fromDeg: number,
    toDeg: number,
    segments = 12,
): void {
    for (let i = 0; i <= segments; i++) {
        const deg = fromDeg + ((toDeg - fromDeg) * i) / segments;
        const rad = (deg * Math.PI) / 180;
        const x = cx + Math.cos(rad) * radius;
        const y = cy + Math.sin(rad) * radius;
        if (i === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
    }
    g.stroke();
}

/** 创建 size×size 的头像节点(圆形底 + 扁平人物) */
export function createAvatar(
    parent: Node | null,
    seed: number,
    gender: Gender,
    size: number,
): Node {
    const node = createUINode('avatar', parent, 0, 0, size, size);
    const g = node.addComponent(Graphics);
    const rng = avatarRng(seed);
    const r = size / 2;

    const skin = pick(rng, SKIN_TONES);
    const hair = pick(rng, HAIR_COLORS);
    const cloth = pick(rng, CLOTH_COLORS);
    const bg = pick(rng, BG_COLORS);
    const hairStyle = Math.floor(rng() * (gender === 'male' ? 3 : 4));
    const glasses = rng() < 0.28;
    const beard = gender === 'male' && rng() < 0.22;
    const blush = rng() < 0.3;

    // 背景圆
    g.fillColor = col(bg);
    g.circle(0, 0, r * 0.98);
    g.fill();

    // 后发(长发/波波头先画在头后面)
    if (gender === 'female' && (hairStyle === 0 || hairStyle === 2)) {
        g.fillColor = col(hair);
        g.ellipse(0, -r * 0.08, r * 0.62, r * 0.68);
        g.fill();
    }

    // 身体(肩部椭圆,底部被圆形裁掉一部分也无妨,保持在圆内)
    g.fillColor = col(cloth);
    g.ellipse(0, -r * 0.92, r * 0.6, r * 0.45);
    g.fill();

    // 脖子
    g.fillColor = col(skin);
    g.rect(-r * 0.11, -r * 0.62, r * 0.22, r * 0.26);
    g.fill();

    // 头
    g.fillColor = col(skin);
    g.ellipse(0, r * 0.02, r * 0.5, r * 0.54);
    g.fill();

    // 前发
    g.fillColor = col(hair);
    if (gender === 'male') {
        if (hairStyle === 0) {
            // 平头
            g.roundRect(-r * 0.5, r * 0.2, r * 1.0, r * 0.38, r * 0.16);
        } else if (hairStyle === 1) {
            // 侧分
            g.roundRect(-r * 0.5, r * 0.18, r * 1.0, r * 0.34, r * 0.15);
            g.roundRect(-r * 0.5, r * 0.05, r * 0.24, r * 0.3, r * 0.1);
        } else {
            // 寸头(薄一层)
            g.ellipse(0, r * 0.34, r * 0.5, r * 0.24);
        }
    } else {
        // 女:通用刘海
        g.roundRect(-r * 0.5, r * 0.16, r * 1.0, r * 0.4, r * 0.18);
        if (hairStyle === 1) {
            // 丸子头
            g.circle(0, r * 0.62, r * 0.17);
        } else if (hairStyle === 3) {
            // 侧马尾
            g.circle(r * 0.52, r * 0.28, r * 0.16);
        }
    }
    g.fill();

    // 眉毛
    g.strokeColor = col(hair);
    g.lineWidth = r * 0.05;
    g.moveTo(-r * 0.3, r * 0.14);
    g.lineTo(-r * 0.12, r * 0.16);
    g.moveTo(r * 0.12, r * 0.16);
    g.lineTo(r * 0.3, r * 0.14);
    g.stroke();

    // 眼睛
    g.fillColor = col(0x2b2b33);
    g.circle(-r * 0.2, r * 0.02, r * 0.05);
    g.circle(r * 0.2, r * 0.02, r * 0.05);
    g.fill();

    // 眼镜
    if (glasses) {
        g.strokeColor = col(0x2b2b33);
        g.lineWidth = r * 0.04;
        g.circle(-r * 0.2, r * 0.02, r * 0.13);
        g.circle(r * 0.2, r * 0.02, r * 0.13);
        g.stroke();
        g.moveTo(-r * 0.07, r * 0.02);
        g.lineTo(r * 0.07, r * 0.02);
        g.stroke();
    }

    // 腮红
    if (blush) {
        g.fillColor = col(0xff9d9d, 130);
        g.ellipse(-r * 0.32, -r * 0.12, r * 0.09, r * 0.06);
        g.ellipse(r * 0.32, -r * 0.12, r * 0.09, r * 0.06);
        g.fill();
    }

    // 鼻子
    g.strokeColor = col(skin === SKIN_TONES[0] ? 0xe0a884 : 0xb97f57);
    g.lineWidth = r * 0.03;
    g.moveTo(0, -r * 0.04);
    g.lineTo(0, -r * 0.12);
    g.stroke();

    // 嘴(微笑弧线,200°→340° 经过底部)
    g.strokeColor = col(0x8c5a4a);
    g.lineWidth = r * 0.045;
    strokeArcPolyline(g, 0, -r * 0.14, r * 0.13, 210, 330);

    // 胡须(沿下颌的粗弧线)
    if (beard) {
        g.strokeColor = col(hair, 220);
        g.lineWidth = r * 0.1;
        strokeArcPolyline(g, 0, r * 0.02, r * 0.42, 205, 335);
    }

    return node;
}
