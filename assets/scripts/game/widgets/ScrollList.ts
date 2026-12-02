/**
 * 自绘轻量纵向滚动列表:Mask 视窗 + content 拖拽位移(无惯性)。
 * 子项用 addItem 追加,项内按钮的点击由 Button 自身的拖拽阈值保证不冲突。
 */
import { EventTouch, Mask, Node, UITransform, Vec2 } from 'cc';
import { createUINode } from './ui';

export class ScrollList {
    readonly node: Node;
    private readonly content: Node;
    private readonly viewWidth: number;
    private readonly viewHeight: number;
    /** 已排布的内容高度(从 content 顶部往下) */
    private cursorY = 0;
    private offset = 0;
    private dragging = false;
    private lastTouch = new Vec2();

    constructor(parent: Node, x: number, y: number, width: number, height: number) {
        this.viewWidth = width;
        this.viewHeight = height;
        this.node = createUINode('scroll-list', parent, x, y, width, height);
        const mask = this.node.addComponent(Mask);
        mask.type = Mask.Type.RECT;

        // content 顶对齐:锚点 (0.5, 1),初始位置在视窗顶部
        this.content = createUINode('content', this.node, 0, height / 2, width, 0);
        this.content.getComponent(UITransform)!.setAnchorPoint(0.5, 1);
        this.applyOffset();

        this.node.on(Node.EventType.TOUCH_START, this.onTouchStart, this);
        this.node.on(Node.EventType.TOUCH_MOVE, this.onTouchMove, this);
        this.node.on(Node.EventType.TOUCH_END, this.onTouchEnd, this);
        this.node.on(Node.EventType.TOUCH_CANCEL, this.onTouchEnd, this);
    }

    /** 追加一个子项(item 锚点为 (0.5, 0.5),由列表负责纵向定位) */
    addItem(item: Node, height: number, spacing = 0): void {
        this.content.addChild(item);
        item.setPosition(0, -(this.cursorY + height / 2), 0);
        this.cursorY += height + spacing;
        this.applyOffset();
    }

    clear(): void {
        // 必须 destroy:removeAllChildren 只摘除不销毁,重建列表会累积游离节点
        this.content.destroyAllChildren();
        this.cursorY = 0;
        this.offset = 0;
        this.applyOffset();
    }

    scrollToTop(): void {
        this.offset = 0;
        this.applyOffset();
    }

    private maxOffset(): number {
        return Math.max(0, this.cursorY - this.viewHeight);
    }

    private applyOffset(): void {
        this.offset = Math.max(0, Math.min(this.maxOffset(), this.offset));
        // 内容跟随手指:offset 增大 → content 上移 → 露出下方内容
        this.content.setPosition(0, this.viewHeight / 2 + this.offset, 0);
    }

    private onTouchStart(e: EventTouch): void {
        this.dragging = true;
        this.lastTouch = e.getUILocation();
    }

    private onTouchMove(e: EventTouch): void {
        if (!this.dragging) return;
        const loc = e.getUILocation();
        this.offset += loc.y - this.lastTouch.y;
        this.lastTouch = loc;
        this.applyOffset();
    }

    private onTouchEnd(): void {
        this.dragging = false;
    }
}
