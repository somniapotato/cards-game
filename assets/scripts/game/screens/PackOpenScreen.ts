/**
 * 开包流程:卡背 → 点击翻转(Tween scaleX)→ 稀有度光效 → 结果卡展示。
 * 进入本屏即完成抽取(消耗卡包、自动入收藏、持久化),翻转只是演出。
 */
import { Graphics, Node, tween, UIOpacity, Vec3 } from 'cc';
import { PACK_CONFIGS, type PackType } from '../../core/config';
import type { PersonCard } from '../../core/generator/person';
import type { CollectionEntry } from '../../core/save/save';
import type { Rarity } from '../../core/scoring/score';
import type { GameContext } from '../GameContext';
import { t } from '../i18n';
import { createAvatar } from '../render/Avatar';
import { col, FONT, HEX, RARITY_HEX } from '../theme';
import { Button } from '../widgets/Button';
import { Toast } from '../widgets/Toast';
import { createLabel, createPanel, createUINode, drawPanel } from '../widgets/ui';
import { CardDetailScreen } from './CardDetailScreen';
import { Screen } from './Screen';

const CARD_W = 440;
const CARD_H = 620;

export class PackOpenScreen extends Screen {
    private readonly packType: PackType;
    private entry: CollectionEntry | null = null;
    private card: PersonCard | null = null;
    private cardNode: Node | null = null;
    private backNode: Node | null = null;
    private flipped = false;
    private revealed = false;

    constructor(ctx: GameContext, packType: PackType) {
        super(ctx);
        this.packType = packType;
        this.build();
    }

    protected screenName(): string {
        return 'pack-open';
    }

    build(): void {
        const cfg = PACK_CONFIGS[this.packType];
        createLabel(this.node, cfg.name, 0, 580, {
            fontSize: FONT.header,
            bold: true,
            color: col(HEX.text),
        });

        // 进入即抽取(扣包 + 入收藏 + 落盘);卡不足时展示空态(不能在构造函数里 pop)
        const outcome = this.ctx.state.draw(this.packType);
        if (!outcome) {
            createLabel(this.node, t('home.noPack'), 0, 60, {
                fontSize: FONT.body,
                color: col(HEX.textDim),
            });
            new Button(this.node, 0, -60, {
                width: 300,
                height: 76,
                text: t('common.back'),
                fontSize: FONT.body,
                fill: HEX.panelLight,
                pressedFill: HEX.disabled,
                onTap: () => this.ctx.screens.pop(),
            });
            return;
        }
        this.entry = outcome.entry;
        this.card = outcome.card;

        this.cardNode = createUINode('card', this.node, 0, 60, CARD_W, CARD_H);
        this.backNode = this.buildCardBack(this.cardNode);
        const front = this.buildCardFront(this.cardNode, this.card);
        front.active = false;

        createLabel(this.node, t('pack.tapToFlip'), 0, -300, {
            fontSize: FONT.small,
            color: col(HEX.textDim),
        });

        this.cardNode.on(Node.EventType.TOUCH_END, () => this.flip(front), this);

        // 新达成成就提示(领取在成就页)
        for (const ach of outcome.newAchievements) {
            Toast.show(t('pack.newAchievement', { name: ach.name }));
        }
    }

    private buildCardBack(parent: Node): Node {
        const back = createUINode('card-back', parent, 0, 0, CARD_W, CARD_H);
        drawPanel(back, CARD_W, CARD_H, {
            fill: col(HEX.panelLight),
            radius: 28,
            stroke: col(HEX.primary),
            strokeWidth: 4,
        });
        // 简单花纹:同心圆 + 中央问号
        const g = back.getComponent(Graphics)!;
        g.strokeColor = col(HEX.primary, 120);
        g.lineWidth = 3;
        g.circle(0, 40, 120);
        g.circle(0, 40, 90);
        g.stroke();
        createLabel(back, '?', 0, 40, {
            fontSize: 120,
            bold: true,
            color: col(HEX.primary),
        });
        createLabel(back, t('app.title'), 0, -180, {
            fontSize: FONT.small,
            color: col(HEX.textDim),
        });
        return back;
    }

    private buildCardFront(parent: Node, card: PersonCard): Node {
        const rarityColor = RARITY_HEX[card.rarity];
        const front = createUINode('card-front', parent, 0, 0, CARD_W, CARD_H);
        drawPanel(front, CARD_W, CARD_H, {
            fill: col(HEX.panel),
            radius: 28,
            stroke: col(rarityColor),
            strokeWidth: 6,
        });

        const avatar = createAvatar(front, card.seed, card.gender, 200);
        avatar.setPosition(0, 150, 0);

        createLabel(front, card.name, 0, 10, {
            fontSize: FONT.header,
            bold: true,
            color: col(HEX.text),
        });
        const genderText = t(card.gender === 'male' ? 'attr.gender.male' : 'attr.gender.female');
        createLabel(front, `${genderText} · ${card.age} · ${card.city}`, 0, -40, {
            fontSize: FONT.small,
            color: col(HEX.textDim),
        });

        // 稀有度徽标
        const badge = createPanel(front, 0, -110, 140, 56, {
            fill: col(rarityColor),
            radius: 28,
        });
        createLabel(badge, card.rarity, 0, 0, {
            fontSize: FONT.body,
            bold: true,
            color: col(0x1a1b26),
        });
        createLabel(front, t('detail.score', { score: card.totalScore }), 0, -180, {
            fontSize: FONT.body,
            color: col(HEX.gold),
        });
        return front;
    }

    /** SSR/UR 光效:卡后光晕 + 呼吸环 */
    private buildGlow(rarity: Rarity): void {
        if (rarity !== 'SSR' && rarity !== 'UR') return;
        if (!this.cardNode) return;
        const glow = createUINode('glow', this.cardNode, 0, 0, CARD_W, CARD_H);
        glow.setSiblingIndex(0); // 压在卡牌底下
        const g = glow.addComponent(Graphics);
        const color = RARITY_HEX[rarity];
        g.fillColor = col(color, rarity === 'UR' ? 60 : 40);
        g.circle(0, 0, 330);
        g.fill();
        if (rarity === 'UR') {
            g.strokeColor = col(color, 160);
            g.lineWidth = 6;
            g.circle(0, 0, 300);
            g.stroke();
            g.strokeColor = col(HEX.gold, 120);
            g.lineWidth = 3;
            g.circle(0, 0, 360);
            g.stroke();
        }
        const opacity = glow.addComponent(UIOpacity);
        tween<UIOpacity>(opacity)
            .repeatForever(
                tween<UIOpacity>(opacity).to(0.8, { opacity: 120 }).to(0.8, { opacity: 255 }),
            )
            .start();
        tween(glow)
            .repeatForever(
                tween(glow)
                    .to(1.0, { scale: new Vec3(1.06, 1.06, 1) })
                    .to(1.0, { scale: new Vec3(1, 1, 1) }),
            )
            .start();
    }

    private flip(front: Node): void {
        if (this.flipped || !this.cardNode || !this.card) return;
        this.flipped = true;
        const cardNode = this.cardNode;
        const rarity = this.card.rarity;
        tween(cardNode)
            .to(0.22, { scale: new Vec3(0.02, 1.05, 1) }, { easing: 'quadIn' })
            .call(() => {
                if (this.backNode) this.backNode.active = false;
                front.active = true;
                this.buildGlow(rarity);
            })
            .to(0.26, { scale: new Vec3(1, 1, 1) }, { easing: 'backOut' })
            .call(() => this.showActions())
            .start();
    }

    private showActions(): void {
        if (this.revealed || !this.entry) return;
        this.revealed = true;
        const remaining = this.ctx.state.save.packs[this.packType];
        const entryId = this.entry.id;

        new Button(this.node, 0, -390, {
            width: 420,
            height: 80,
            text: t('pack.draw.detail'),
            fontSize: FONT.body,
            fill: HEX.primary,
            pressedFill: HEX.primaryDark,
            radius: 20,
            onTap: () => this.ctx.screens.push(new CardDetailScreen(this.ctx, entryId)),
        });
        if (remaining > 0) {
            new Button(this.node, 0, -490, {
                width: 420,
                height: 80,
                text: t('pack.draw.again', { count: remaining }),
                fontSize: FONT.body,
                fill: HEX.panelLight,
                pressedFill: HEX.disabled,
                radius: 20,
                onTap: () => this.ctx.screens.replace(new PackOpenScreen(this.ctx, this.packType)),
            });
        }
        new Button(this.node, 0, -590, {
            width: 420,
            height: 80,
            text: t('pack.draw.back'),
            fontSize: FONT.body,
            fill: HEX.panel,
            pressedFill: HEX.panelLight,
            radius: 20,
            onTap: () => this.ctx.screens.pop(),
        });
    }
}
