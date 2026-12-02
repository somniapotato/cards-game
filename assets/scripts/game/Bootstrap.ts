/**
 * 引导场景唯一挂载组件:初始化平台 / GameState / 屏幕栈 / Toast,
 * 注册标签页工厂,驱动回复计时 tick,退到后台时落盘。
 */
import { _decorator, Component, Game, game } from 'cc';
import { LocalPlatform } from '../platform/LocalPlatform';
import { GameState } from './GameState';
import type { GameContext } from './GameContext';
import { AchievementsScreen } from './screens/AchievementsScreen';
import { CollectionScreen } from './screens/CollectionScreen';
import { HomeScreen } from './screens/HomeScreen';
import { ScreenManager } from './screens/ScreenManager';
import { createUINode } from './widgets/ui';
import { Toast } from './widgets/Toast';

const { ccclass } = _decorator;

@ccclass('Bootstrap')
export class Bootstrap extends Component {
    private state: GameState | null = null;
    private screens: ScreenManager | null = null;
    private tickAccum = 0;

    start(): void {
        const platform = new LocalPlatform();
        this.state = GameState.load(platform);

        const uiRoot = createUINode('ui-root', this.node, 0, 0, 750, 1334);
        // Toast 层在 ui-root 之后挂载,保证渲染在所有屏幕之上
        Toast.attach(this.node);
        this.screens = new ScreenManager(uiRoot);
        const ctx: GameContext = { state: this.state, screens: this.screens, uiRoot };

        this.screens.registerTab('home', () => new HomeScreen(ctx));
        this.screens.registerTab('collection', () => new CollectionScreen(ctx));
        this.screens.registerTab('achievements', () => new AchievementsScreen(ctx));
        this.screens.openTab('home');

        // 退到后台落盘,回来结算回复计时
        game.on(Game.EVENT_HIDE, () => this.state?.persist(), this);
        game.on(Game.EVENT_SHOW, () => this.state?.tick(), this);
    }

    update(dt: number): void {
        if (!this.state || !this.screens) return;
        this.tickAccum += dt;
        if (this.tickAccum >= 1) {
            this.state.tick();
            this.screens.tick(this.tickAccum);
            this.tickAccum = 0;
        }
    }
}
