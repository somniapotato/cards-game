/**
 * 概率公示页:各卡包稀有度概率表,数据与抽取逻辑共用同一份 core 配置。
 */
import { Label } from 'cc';
import { PACK_CONFIGS, type PackType } from '../../core/config';
import { getPackProbabilityTable } from '../../core/gacha/packs';
import { RARITY_ORDER, rarityRank } from '../../core/scoring/score';
import type { GameContext } from '../GameContext';
import { t } from '../i18n';
import { col, FONT, HEX, RARITY_HEX } from '../theme';
import { Button } from '../widgets/Button';
import { ScrollList } from '../widgets/ScrollList';
import { createLabel, createPanel, createUINode } from '../widgets/ui';
import { Screen } from './Screen';

const PACK_ORDER: readonly PackType[] = ['basic', 'heart', 'fate'];
const ROW_H = 52;

export class ProbabilityScreen extends Screen {
    constructor(ctx: GameContext) {
        super(ctx);
        this.build();
    }

    protected screenName(): string {
        return 'probability';
    }

    build(): void {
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
        createLabel(this.node, t('prob.title'), 0, 600, {
            fontSize: FONT.header,
            bold: true,
            color: col(HEX.text),
        });

        const scroll = new ScrollList(this.node, 0, -60, 700, 1130);
        for (const pack of PACK_ORDER) {
            scroll.addItem(this.buildPackPanel(pack), packPanelHeight(), 24);
        }
        const note = createUINode('note', scroll.node, 0, 0, 660, 60);
        createLabel(note, t('prob.note'), 0, 0, {
            fontSize: FONT.tiny,
            color: col(HEX.textDim),
            wrapWidth: 660,
            align: Label.HorizontalAlign.LEFT,
        });
        scroll.addItem(note, 60);
    }

    private buildPackPanel(pack: PackType) {
        const cfg = PACK_CONFIGS[pack];
        const table = getPackProbabilityTable(pack);
        const height = packPanelHeight();
        const panel = createUINode(`prob-${pack}`, this.node, 0, 0, 690, height);
        createPanel(panel, 0, 0, 690, height, { fill: col(HEX.panel), radius: 20 });

        createLabel(panel, cfg.name, -310, height / 2 - 44, {
            fontSize: FONT.body,
            bold: true,
            color: col(HEX.text),
            anchorX: 0,
            align: Label.HorizontalAlign.LEFT,
        });
        const floorText =
            rarityRank(cfg.floor) > 0
                ? t('prob.floor', { rarity: cfg.floor })
                : t('prob.noFloor');
        createLabel(panel, floorText, 310, height / 2 - 44, {
            fontSize: FONT.tiny,
            color: col(HEX.gold),
            anchorX: 1,
            align: Label.HorizontalAlign.RIGHT,
        });

        RARITY_ORDER.forEach((rarity, i) => {
            const y = height / 2 - 100 - i * ROW_H;
            createLabel(panel, rarity, -310, y, {
                fontSize: FONT.small,
                bold: true,
                color: col(RARITY_HEX[rarity]),
                anchorX: 0,
                align: Label.HorizontalAlign.LEFT,
            });
            createLabel(panel, `${(table[rarity] * 100).toFixed(1)}%`, 310, y, {
                fontSize: FONT.small,
                color: col(table[rarity] > 0 ? HEX.text : HEX.textDim),
                anchorX: 1,
                align: Label.HorizontalAlign.RIGHT,
            });
        });
        return panel;
    }
}

function packPanelHeight(): number {
    return 120 + RARITY_ORDER.length * ROW_H;
}
