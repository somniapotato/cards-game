/**
 * GameContext:screens/widgets 共享的上下文,避免相互 import 形成环。
 */
import type { Node } from 'cc';
import type { GameState } from './GameState';
import type { ScreenManager } from './screens/ScreenManager';

export interface GameContext {
    state: GameState;
    screens: ScreenManager;
    /** 屏幕挂载根节点(Canvas 下的 ui 节点) */
    uiRoot: Node;
}
