/**
 * 模态选择器:半透明遮罩 + 选项滚动列表,用于图鉴筛选(稀有度/职业/标签)。
 */
import { EventTouch, Graphics, Node } from 'cc';
import { t } from '../i18n';
import { col, FONT, HEX } from '../theme';
import { Button } from './Button';
import { ScrollList } from './ScrollList';
import { createLabel, createUINode, drawPanel } from './ui';

export interface PickerOption {
    label: string;
    value: string;
}

const PANEL_WIDTH = 620;
const ROW_HEIGHT = 84;
const MAX_LIST_HEIGHT = 720;

export function showPicker(
    root: Node,
    title: string,
    options: readonly PickerOption[],
    current: string,
    onPick: (value: string) => void,
): void {
    const overlay = createUINode('picker-overlay', root, 0, 0, 750, 1334);
    const dim = overlay.addComponent(Graphics);
    dim.fillColor = col(0x000000, 160);
    dim.rect(-375, -667, 750, 1334);
    dim.fill();
    // 遮罩吞掉所有触摸(子节点冒泡之后触发),防止穿透到下层屏幕
    const swallow = (e: EventTouch) => {
        e.propagationStopped = true;
    };
    overlay.on(Node.EventType.TOUCH_START, swallow);
    overlay.on(Node.EventType.TOUCH_MOVE, swallow);
    overlay.on(Node.EventType.TOUCH_END, swallow);
    overlay.on(Node.EventType.TOUCH_CANCEL, swallow);

    const listHeight = Math.min(MAX_LIST_HEIGHT, options.length * ROW_HEIGHT);
    const panelHeight = listHeight + 220;
    const panel = createUINode('picker-panel', overlay, 0, 0, PANEL_WIDTH, panelHeight);
    drawPanel(panel, PANEL_WIDTH, panelHeight, { fill: col(HEX.panel), radius: 24 });

    createLabel(panel, title, 0, panelHeight / 2 - 60, {
        fontSize: FONT.header,
        bold: true,
        color: col(HEX.text),
    });

    const scroll = new ScrollList(panel, 0, -20, PANEL_WIDTH - 40, listHeight);
    for (const opt of options) {
        const selected = opt.value === current;
        const btn = new Button(scroll.node, 0, 0, {
            width: PANEL_WIDTH - 80,
            height: ROW_HEIGHT - 16,
            text: opt.label,
            fontSize: FONT.body,
            fill: selected ? HEX.primary : HEX.panelLight,
            pressedFill: HEX.primaryDark,
            radius: 12,
            onTap: () => {
                overlay.destroy();
                if (opt.value !== current) onPick(opt.value);
            },
        });
        scroll.addItem(btn.node, ROW_HEIGHT - 16, 16);
    }

    new Button(panel, 0, -panelHeight / 2 + 55, {
        width: 240,
        height: 64,
        text: t('common.cancel'),
        fontSize: FONT.body,
        fill: HEX.panelLight,
        pressedFill: HEX.disabled,
        onTap: () => overlay.destroy(),
    });
}
