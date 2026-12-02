/**
 * 全局 Toast:排队展示,淡入 → 停留 → 淡出。
 * Bootstrap 启动时 attach 到 Canvas,之后任意处 Toast.show(text)。
 */
import { Graphics, Label, Node, tween, UIOpacity, Vec3 } from 'cc';
import { col, FONT, HEX } from '../theme';
import { createLabel, createUINode } from './ui';

const TOAST_WIDTH = 620;
const TOAST_HEIGHT = 84;

export class Toast {
    private static host: Node | null = null;
    private static queue: string[] = [];
    private static showing = false;

    static attach(root: Node): void {
        Toast.host = createUINode('toast-layer', root, 0, 0, 750, 1334);
        Toast.queue = [];
        Toast.showing = false;
    }

    static show(text: string): void {
        if (!Toast.host) return;
        Toast.queue.push(text);
        if (!Toast.showing) Toast.next();
    }

    private static next(): void {
        const host = Toast.host;
        const text = Toast.queue.shift();
        if (!host || text === undefined) {
            Toast.showing = false;
            return;
        }
        Toast.showing = true;

        const node = createUINode('toast', host, 0, 180, TOAST_WIDTH, TOAST_HEIGHT);
        const g = node.addComponent(Graphics);
        g.fillColor = col(0x000000, 210);
        g.roundRect(-TOAST_WIDTH / 2, -TOAST_HEIGHT / 2, TOAST_WIDTH, TOAST_HEIGHT, 20);
        g.fill();
        createLabel(node, text, 0, 0, {
            fontSize: FONT.small,
            color: col(HEX.text),
            wrapWidth: TOAST_WIDTH - 48,
            align: Label.HorizontalAlign.CENTER,
        });

        const opacity = node.addComponent(UIOpacity);
        opacity.opacity = 0;
        node.setScale(new Vec3(0.9, 0.9, 1));
        tween<UIOpacity>(opacity).to(0.2, { opacity: 255 }).start();
        tween(node)
            .to(0.2, { scale: new Vec3(1, 1, 1) }, { easing: 'backOut' })
            .delay(1.6)
            .call(() => {
                tween<UIOpacity>(opacity)
                    .to(0.3, { opacity: 0 })
                    .call(() => {
                        node.destroy();
                        Toast.next();
                    })
                    .start();
            })
            .start();
    }
}
