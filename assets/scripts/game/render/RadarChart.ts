/**
 * 六维雷达图:Graphics 绘制六边形网格 + 数据多边形 + 顶点维度标签。
 */
import { Graphics, Node } from 'cc';
import { DIMENSION_KEYS, type SixDimensions } from '../../core/scoring/score';
import { t, type I18nKey } from '../i18n';
import { col, FONT, HEX } from '../theme';
import { createLabel, createUINode } from '../widgets/ui';

const DIM_LABEL_KEYS: Record<keyof SixDimensions, I18nKey> = {
    appearance: 'dim.appearance',
    economy: 'dim.economy',
    background: 'dim.background',
    personality: 'dim.personality',
    life: 'dim.life',
    emotion: 'dim.emotion',
};

function axisPoint(index: number, radius: number): { x: number; y: number } {
    // 第 0 维在正上方,顺时针排布
    const rad = ((90 - index * 60) * Math.PI) / 180;
    return { x: Math.cos(rad) * radius, y: Math.sin(rad) * radius };
}

export function createRadarChart(
    parent: Node | null,
    dims: SixDimensions,
    size: number,
): Node {
    const node = createUINode('radar-chart', parent, 0, 0, size, size);
    const g = node.addComponent(Graphics);
    const radius = size / 2 - 46;

    // 网格:3 圈六边形 + 轴线
    g.strokeColor = col(HEX.line);
    g.lineWidth = 2;
    for (const ratio of [1 / 3, 2 / 3, 1]) {
        for (let i = 0; i < 6; i++) {
            const p = axisPoint(i, radius * ratio);
            if (i === 0) g.moveTo(p.x, p.y);
            else g.lineTo(p.x, p.y);
        }
        g.close();
        g.stroke();
    }
    for (let i = 0; i < 6; i++) {
        const p = axisPoint(i, radius);
        g.moveTo(0, 0);
        g.lineTo(p.x, p.y);
    }
    g.stroke();

    // 数据多边形
    const values = DIMENSION_KEYS.map((k) => Math.max(0, Math.min(100, dims[k])) / 100);
    for (let i = 0; i < 6; i++) {
        const p = axisPoint(i, radius * values[i]);
        if (i === 0) g.moveTo(p.x, p.y);
        else g.lineTo(p.x, p.y);
    }
    g.close();
    g.fillColor = col(HEX.primary, 70);
    g.fill();
    g.strokeColor = col(HEX.primary);
    g.lineWidth = 3;
    g.stroke();

    // 顶点圆点
    g.fillColor = col(HEX.primary);
    for (let i = 0; i < 6; i++) {
        const p = axisPoint(i, radius * values[i]);
        g.circle(p.x, p.y, 5);
    }
    g.fill();

    // 维度标签(带数值)
    DIMENSION_KEYS.forEach((key, i) => {
        const p = axisPoint(i, radius + 28);
        createLabel(node, `${t(DIM_LABEL_KEYS[key])} ${Math.round(dims[key])}`, p.x, p.y, {
            fontSize: FONT.tiny,
            color: col(HEX.textDim),
        });
    });

    return node;
}
