/**
 * 自绘轻量按钮:Graphics 圆角底 + Label,按下变色,
 * 拖动超过阈值取消点击(与 ScrollList 拖拽共存)。
 */
import { EventTouch, Label, Node, Vec2 } from 'cc';
import { col, FONT, HEX } from '../theme';
import { createUINode, drawPanel } from './ui';

export interface ButtonOptions {
    width: number;
    height: number;
    text?: string;
    fontSize?: number;
    fill?: number;
    pressedFill?: number;
    disabledFill?: number;
    textColor?: number;
    disabledTextColor?: number;
    radius?: number;
    stroke?: number;
    strokeWidth?: number;
    onTap?: () => void;
}

const DRAG_CANCEL_PX = 20;

export class Button {
    readonly node: Node;
    private readonly label: Label;
    private readonly opts: ButtonOptions;
    private enabled = true;
    private pressed = false;
    private startLoc = new Vec2();

    constructor(parent: Node, x: number, y: number, opts: ButtonOptions) {
        this.opts = opts;
        this.node = createUINode('button', parent, x, y, opts.width, opts.height);
        const labelNode = createUINode('text', this.node, 0, 0, opts.width, opts.height);
        this.label = labelNode.addComponent(Label);
        this.label.string = opts.text ?? '';
        this.label.fontSize = opts.fontSize ?? FONT.body;
        this.label.lineHeight = Math.round((opts.fontSize ?? FONT.body) * 1.3);
        this.label.horizontalAlign = Label.HorizontalAlign.CENTER;
        this.label.verticalAlign = Label.VerticalAlign.CENTER;
        this.label.overflow = Label.Overflow.SHRINK;

        this.node.on(Node.EventType.TOUCH_START, this.onTouchStart, this);
        this.node.on(Node.EventType.TOUCH_MOVE, this.onTouchMove, this);
        this.node.on(Node.EventType.TOUCH_END, this.onTouchEnd, this);
        this.node.on(Node.EventType.TOUCH_CANCEL, this.onTouchCancel, this);
        this.redraw();
    }

    setText(text: string): void {
        this.label.string = text;
    }

    setEnabled(enabled: boolean): void {
        this.enabled = enabled;
        this.redraw();
    }

    setOnTap(onTap: () => void): void {
        this.opts.onTap = onTap;
    }

    private onTouchStart(e: { getUILocation(): Vec2 }): void {
        if (!this.enabled) return;
        this.pressed = true;
        this.startLoc = e.getUILocation();
        this.redraw();
    }

    private onTouchMove(e: { getUILocation(): Vec2 }): void {
        if (!this.pressed) return;
        const loc = e.getUILocation();
        const dx = loc.x - this.startLoc.x;
        const dy = loc.y - this.startLoc.y;
        if (Math.sqrt(dx * dx + dy * dy) > DRAG_CANCEL_PX) {
            this.pressed = false;
            this.redraw();
        }
    }

    private onTouchEnd(e: EventTouch): void {
        // 吞掉抬起事件,避免穿透触发下层重叠节点(遮罩/弹窗场景);
        // START/MOVE 不阻断,保证 ScrollList 祖先仍能拖拽滚动
        e.propagationStopped = true;
        const wasPressed = this.pressed;
        this.pressed = false;
        this.redraw();
        if (wasPressed && this.enabled && this.opts.onTap) {
            this.opts.onTap();
        }
    }

    private onTouchCancel(): void {
        this.pressed = false;
        this.redraw();
    }

    private redraw(): void {
        const o = this.opts;
        const fillHex = !this.enabled
            ? (o.disabledFill ?? HEX.disabled)
            : this.pressed
              ? (o.pressedFill ?? o.fill ?? HEX.primaryDark)
              : (o.fill ?? HEX.primary);
        drawPanel(this.node, o.width, o.height, {
            fill: col(fillHex),
            radius: o.radius ?? 16,
            stroke: o.stroke !== undefined ? col(o.stroke) : undefined,
            strokeWidth: o.strokeWidth,
        });
        this.label.color = col(
            this.enabled ? (o.textColor ?? HEX.text) : (o.disabledTextColor ?? HEX.textDim),
        );
    }
}
