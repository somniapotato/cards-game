/**
 * 底部导航:主页 / 图鉴 / 成就。标签页工厂注册在 ScreenManager,
 * 本组件只发 tab 切换请求,不 import 具体屏幕(避免循环依赖)。
 */
import { Node } from 'cc';
import { t } from '../i18n';
import type { TabId } from '../screens/ScreenManager';
import { col, FONT, HEX } from '../theme';
import { Button } from './Button';
import { createUINode, drawPanel } from './ui';

const NAV_HEIGHT = 120;
const TABS: readonly { id: TabId; labelKey: 'nav.home' | 'nav.collection' | 'nav.achievements' }[] = [
    { id: 'home', labelKey: 'nav.home' },
    { id: 'collection', labelKey: 'nav.collection' },
    { id: 'achievements', labelKey: 'nav.achievements' },
];

export function createBottomNav(parent: Node, active: TabId, onSelect: (tab: TabId) => void): Node {
    const bar = createUINode('bottom-nav', parent, 0, -667 + NAV_HEIGHT / 2, 750, NAV_HEIGHT);
    drawPanel(bar, 750, NAV_HEIGHT, { fill: col(HEX.panel), radius: 0 });

    const btnWidth = 750 / TABS.length;
    TABS.forEach((tab, i) => {
        const x = -375 + btnWidth * (i + 0.5);
        const isActive = tab.id === active;
        new Button(bar, x, 0, {
            width: btnWidth - 40,
            height: 84,
            text: t(tab.labelKey),
            fontSize: FONT.body,
            fill: isActive ? HEX.primary : HEX.panel,
            pressedFill: isActive ? HEX.primaryDark : HEX.panelLight,
            textColor: isActive ? HEX.text : HEX.textDim,
            radius: 20,
            onTap: () => {
                if (!isActive) onSelect(tab.id);
            },
        });
    });
    return bar;
}

export { NAV_HEIGHT };
