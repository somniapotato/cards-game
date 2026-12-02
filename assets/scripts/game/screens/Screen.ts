/**
 * Screen 基类:一个屏幕 = uiRoot 下一个 750×1334 节点 + 生命周期钩子。
 * 屏幕为纯代码对象(非 Cocos 组件),由 ScreenManager 管理栈。
 */
import { Node } from 'cc';
import type { GameContext } from '../GameContext';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../theme';
import { createUINode } from '../widgets/ui';

export abstract class Screen {
    readonly node: Node;

    constructor(protected readonly ctx: GameContext) {
        this.node = createUINode(this.screenName(), ctx.uiRoot, 0, 0, DESIGN_WIDTH, DESIGN_HEIGHT);
    }

    protected abstract screenName(): string;

    /** 构建界面(构造后由子类构造函数末尾调用一次) */
    abstract build(): void;

    /** 变为栈顶可见时调用(含从子屏幕返回) */
    onShow(): void {}

    /** 被新屏幕覆盖时调用 */
    onHide(): void {}

    /** 每秒左右的低频 tick(由 Bootstrap 驱动),用于倒计时刷新 */
    tick(_dtSeconds: number): void {}

    destroy(): void {
        this.node.destroy();
    }
}
