/**
 * 代码驱动 UI 的基础工厂:节点 / 文本 / 圆角面板。
 * 所有新建节点统一设为 UI_2D 层(代码 new Node 默认 DEFAULT 层,相机不可见)。
 */
import { Color, Graphics, Label, Layers, Node, UITransform } from 'cc';
import { col, FONT, HEX } from '../theme';

export function createUINode(
    name: string,
    parent: Node | null,
    x = 0,
    y = 0,
    width = 0,
    height = 0,
): Node {
    const node = new Node(name);
    node.layer = Layers.Enum.UI_2D;
    if (parent) parent.addChild(node);
    const ui = node.addComponent(UITransform);
    ui.setContentSize(width, height);
    node.setPosition(x, y, 0);
    return node;
}

export function setNodeSize(node: Node, width: number, height: number): void {
    const ui = node.getComponent(UITransform)!;
    ui.setContentSize(width, height);
}

export interface LabelOptions {
    fontSize?: number;
    color?: Color;
    bold?: boolean;
    /** 文本框宽度:设置后自动换行并按高度自适应 */
    wrapWidth?: number;
    lineHeight?: number;
    /** 锚点,默认 (0.5, 0.5) 居中 */
    anchorX?: number;
    anchorY?: number;
    align?: number;
}

export function createLabel(
    parent: Node,
    text: string,
    x: number,
    y: number,
    opts: LabelOptions = {},
): Label {
    const node = createUINode('label', parent, x, y);
    const ui = node.getComponent(UITransform)!;
    if (opts.anchorX !== undefined || opts.anchorY !== undefined) {
        ui.setAnchorPoint(opts.anchorX ?? 0.5, opts.anchorY ?? 0.5);
    }
    const label = node.addComponent(Label);
    label.string = text;
    label.fontSize = opts.fontSize ?? FONT.body;
    label.lineHeight = opts.lineHeight ?? Math.round((opts.fontSize ?? FONT.body) * 1.4);
    label.color = opts.color ?? col(HEX.text);
    label.isBold = opts.bold ?? false;
    label.horizontalAlign = opts.align ?? Label.HorizontalAlign.CENTER;
    label.verticalAlign = Label.VerticalAlign.CENTER;
    if (opts.wrapWidth) {
        ui.setContentSize(opts.wrapWidth, label.lineHeight);
        label.overflow = Label.Overflow.RESIZE_HEIGHT;
        label.enableWrapText = true;
        label.horizontalAlign = opts.align ?? Label.HorizontalAlign.LEFT;
    }
    return label;
}

export interface PanelOptions {
    fill?: Color;
    radius?: number;
    stroke?: Color;
    strokeWidth?: number;
}

/** 圆角矩形面板(Graphics 以节点原点为中心绘制) */
export function createPanel(
    parent: Node,
    x: number,
    y: number,
    width: number,
    height: number,
    opts: PanelOptions = {},
): Node {
    const node = createUINode('panel', parent, x, y, width, height);
    drawPanel(node, width, height, opts);
    return node;
}

export function drawPanel(node: Node, width: number, height: number, opts: PanelOptions = {}): void {
    const g = node.getComponent(Graphics) ?? node.addComponent(Graphics);
    g.clear();
    const r = opts.radius ?? 16;
    if (opts.fill) {
        g.fillColor = opts.fill;
        g.roundRect(-width / 2, -height / 2, width, height, r);
        g.fill();
    }
    if (opts.stroke && opts.strokeWidth) {
        g.strokeColor = opts.stroke;
        g.lineWidth = opts.strokeWidth;
        g.roundRect(-width / 2, -height / 2, width, height, r);
        g.stroke();
    }
}
