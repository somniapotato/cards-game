/**
 * 栈式屏幕管理器:push/pop/replace + 标签页根切换。
 * 标签页工厂由 Bootstrap 注册,避免 widgets → screens 的循环依赖。
 */
import type { Node } from 'cc';
import type { Screen } from './Screen';

export type TabId = 'home' | 'collection' | 'achievements';

export class ScreenManager {
    private readonly stack: Screen[] = [];
    private readonly tabFactories = new Map<TabId, () => Screen>();

    constructor(private readonly host: Node) {}

    get top(): Screen | null {
        return this.stack.length > 0 ? this.stack[this.stack.length - 1] : null;
    }

    registerTab(tab: TabId, factory: () => Screen): void {
        this.tabFactories.set(tab, factory);
    }

    /** 切换标签页根(清空整个栈) */
    openTab(tab: TabId): void {
        const factory = this.tabFactories.get(tab);
        if (!factory) return;
        this.replaceRoot(factory());
    }

    push(screen: Screen): void {
        const top = this.top;
        if (top) {
            top.onHide();
            top.node.active = false;
        }
        this.host.addChild(screen.node);
        this.stack.push(screen);
        screen.onShow();
    }

    pop(): void {
        const screen = this.stack.pop();
        if (!screen) return;
        screen.destroy();
        const top = this.top;
        if (top) {
            top.node.active = true;
            top.onShow();
        }
    }

    /** 用新屏幕替换栈顶(如"再开一包") */
    replace(screen: Screen): void {
        const old = this.stack.pop();
        if (old) old.destroy();
        this.host.addChild(screen.node);
        this.stack.push(screen);
        screen.onShow();
    }

    /** 清空栈并推入新根屏幕 */
    replaceRoot(screen: Screen): void {
        while (this.stack.length > 0) {
            this.stack.pop()!.destroy();
        }
        this.host.addChild(screen.node);
        this.stack.push(screen);
        screen.onShow();
    }

    tick(dtSeconds: number): void {
        this.top?.tick(dtSeconds);
    }
}
