/**
 * 卡片详情:头像 / 雷达图 / 属性列表 / 标签 / 文案 / 收藏切换。
 */
import { Label, Node } from 'cc';
import type { PersonCard } from '../../core/generator/person';
import type { GameContext } from '../GameContext';
import { t, type I18nKey } from '../i18n';
import { createAvatar } from '../render/Avatar';
import { createRadarChart } from '../render/RadarChart';
import { col, FONT, HEX, RARITY_HEX } from '../theme';
import { Button } from '../widgets/Button';
import { ScrollList } from '../widgets/ScrollList';
import { createLabel, createPanel, createUINode } from '../widgets/ui';
import { Screen } from './Screen';

const CONTENT_W = 690;

export class CardDetailScreen extends Screen {
    private readonly entryId: string;
    private favoriteBtn: Button | null = null;

    constructor(ctx: GameContext, entryId: string) {
        super(ctx);
        this.entryId = entryId;
        this.build();
    }

    protected screenName(): string {
        return 'card-detail';
    }

    build(): void {
        this.buildHeader();
        const entry = this.ctx.state.findEntry(this.entryId);
        if (!entry) {
            createLabel(this.node, t('detail.missing'), 0, 0, {
                fontSize: FONT.body,
                color: col(HEX.textDim),
            });
            return;
        }
        const card = this.ctx.state.cardOf(entry);
        this.buildContent(card);
    }

    private buildHeader(): void {
        new Button(this.node, -300, 600, {
            width: 120,
            height: 64,
            text: t('common.back'),
            fontSize: FONT.small,
            fill: HEX.panelLight,
            pressedFill: HEX.disabled,
            radius: 14,
            onTap: () => this.ctx.screens.pop(),
        });
        createLabel(this.node, t('detail.title'), 0, 600, {
            fontSize: FONT.header,
            bold: true,
            color: col(HEX.text),
        });
        const entry = this.ctx.state.findEntry(this.entryId);
        this.favoriteBtn = new Button(this.node, 285, 600, {
            width: 160,
            height: 64,
            text: entry?.favorite ? t('detail.favorited') : t('detail.favorite'),
            fontSize: FONT.small,
            fill: HEX.panelLight,
            pressedFill: HEX.disabled,
            radius: 14,
            onTap: () => this.toggleFavorite(),
        });
    }

    private toggleFavorite(): void {
        const favorite = this.ctx.state.toggleFavorite(this.entryId);
        if (favorite === null) return;
        this.favoriteBtn?.setText(favorite ? t('detail.favorited') : t('detail.favorite'));
    }

    private buildContent(card: PersonCard): void {
        const scroll = new ScrollList(this.node, 0, -47, CONTENT_W, 1140);
        const rarityColor = RARITY_HEX[card.rarity];

        // 概要:头像 + 姓名 + 基本信息 + 稀有度/综合分
        const summary = createUINode('summary', scroll.node, 0, 0, CONTENT_W, 560);
        createPanel(summary, 0, 0, CONTENT_W, 560, { fill: col(HEX.panel), radius: 24 });
        const avatar = createAvatar(summary, card.seed, card.gender, 220);
        avatar.setPosition(0, 140, 0);
        createLabel(summary, card.name, 0, -10, {
            fontSize: FONT.header,
            bold: true,
            color: col(HEX.text),
        });
        const genderText = t(card.gender === 'male' ? 'attr.gender.male' : 'attr.gender.female');
        createLabel(summary, `${genderText} · ${card.age} · ${card.city}`, 0, -58, {
            fontSize: FONT.small,
            color: col(HEX.textDim),
        });
        const badge = createPanel(summary, -80, -120, 130, 52, {
            fill: col(rarityColor),
            radius: 26,
        });
        createLabel(badge, card.rarity, 0, 0, {
            fontSize: FONT.body,
            bold: true,
            color: col(0x1a1b26),
        });
        createLabel(summary, t('detail.score', { score: card.totalScore }), 90, -120, {
            fontSize: FONT.body,
            color: col(HEX.gold),
        });
        createLabel(summary, card.flavor, 0, -200, {
            fontSize: FONT.small,
            color: col(HEX.textDim),
            wrapWidth: CONTENT_W - 80,
            align: Label.HorizontalAlign.CENTER,
        });
        scroll.addItem(summary, 560, 24);

        // 六维雷达图
        const radarPanel = createUINode('radar', scroll.node, 0, 0, CONTENT_W, 520);
        createPanel(radarPanel, 0, 0, CONTENT_W, 520, { fill: col(HEX.panel), radius: 24 });
        createLabel(radarPanel, t('detail.radar'), 0, 225, {
            fontSize: FONT.body,
            bold: true,
            color: col(HEX.text),
        });
        const chart = createRadarChart(radarPanel, card.dimensions, 420);
        chart.setPosition(0, -15, 0);
        scroll.addItem(radarPanel, 520, 24);

        // 基本资料
        const rows: [I18nKey, string][] = [
            ['attr.education', card.educationLabel],
            ['attr.occupation', card.occupationName],
            ['attr.income', t('attr.income.value', { income: card.annualIncome })],
            ['attr.height', t('attr.height.value', { height: card.height })],
            ['attr.house', houseText(card)],
            ['attr.family', card.familyTag.text],
        ];
        const attrHeight = 90 + rows.length * 56;
        const attrPanel = createUINode('attrs', scroll.node, 0, 0, CONTENT_W, attrHeight);
        createPanel(attrPanel, 0, 0, CONTENT_W, attrHeight, { fill: col(HEX.panel), radius: 24 });
        createLabel(attrPanel, t('detail.attrs'), 0, attrHeight / 2 - 46, {
            fontSize: FONT.body,
            bold: true,
            color: col(HEX.text),
        });
        rows.forEach(([key, value], i) => {
            const y = attrHeight / 2 - 100 - i * 56;
            createLabel(attrPanel, t(key), -300, y, {
                fontSize: FONT.small,
                color: col(HEX.textDim),
                anchorX: 0,
                align: Label.HorizontalAlign.LEFT,
            });
            createLabel(attrPanel, value, 300, y, {
                fontSize: FONT.small,
                color: col(HEX.text),
                anchorX: 1,
                align: Label.HorizontalAlign.RIGHT,
            });
        });
        scroll.addItem(attrPanel, attrHeight, 24);

        // 标签与爱好
        const tagGroups: [I18nKey, string[]][] = [
            ['detail.tags', [
                ...card.personalityTags.map((x) => x.text),
                ...card.lifeTags.map((x) => x.text),
                ...card.emotionTags.map((x) => x.text),
            ]],
            ['detail.hobbies', card.hobbies],
        ];
        const tagsHeight = 90 + tagGroups.length * 110;
        const tagsPanel = createUINode('tags', scroll.node, 0, 0, CONTENT_W, tagsHeight);
        createPanel(tagsPanel, 0, 0, CONTENT_W, tagsHeight, { fill: col(HEX.panel), radius: 24 });
        createLabel(tagsPanel, t('detail.tags'), 0, tagsHeight / 2 - 46, {
            fontSize: FONT.body,
            bold: true,
            color: col(HEX.text),
        });
        tagGroups.forEach(([key, items], i) => {
            const y = tagsHeight / 2 - 105 - i * 110;
            createLabel(tagsPanel, t(key), -300, y + 22, {
                fontSize: FONT.small,
                color: col(HEX.textDim),
                anchorX: 0,
                align: Label.HorizontalAlign.LEFT,
            });
            createLabel(tagsPanel, items.join('、'), -300, y - 14, {
                fontSize: FONT.small,
                color: col(HEX.text),
                anchorX: 0,
                align: Label.HorizontalAlign.LEFT,
                wrapWidth: CONTENT_W - 80,
            });
        });
        scroll.addItem(tagsPanel, tagsHeight, 24);
    }
}

function houseText(card: PersonCard): string {
    if (card.hasHouse && card.hasCar) return t('attr.house.both');
    if (card.hasHouse) return t('attr.house.house');
    if (card.hasCar) return t('attr.house.car');
    return t('attr.house.none');
}
