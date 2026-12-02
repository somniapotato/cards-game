/**
 * 成就页:列表(进度 / 奖励 / 领取按钮),奖励心动包与命中注定包。
 */
import { Label } from 'cc';
import { PACK_CONFIGS } from '../../core/config';
import type { AchievementDef } from '../../core/achievement/achievements';
import type { GameContext } from '../GameContext';
import { t } from '../i18n';
import { col, FONT, HEX } from '../theme';
import { Button } from '../widgets/Button';
import { createBottomNav } from '../widgets/BottomNav';
import { ScrollList } from '../widgets/ScrollList';
import { Toast } from '../widgets/Toast';
import { createLabel, createPanel, createUINode, drawPanel } from '../widgets/ui';
import { Screen } from './Screen';

const ROW_H = 170;

export class AchievementsScreen extends Screen {
    private list: ScrollList | null = null;

    constructor(ctx: GameContext) {
        super(ctx);
        this.build();
    }

    protected screenName(): string {
        return 'achievements';
    }

    build(): void {
        createLabel(this.node, t('ach.title'), 0, 600, {
            fontSize: FONT.header,
            bold: true,
            color: col(HEX.text),
        });
        this.list = new ScrollList(this.node, 0, 0, 700, 1080);
        createBottomNav(this.node, 'achievements', (tab) => this.ctx.screens.openTab(tab));
        this.rebuild();
    }

    onShow(): void {
        this.rebuild();
    }

    private rebuild(): void {
        if (!this.list) return;
        this.list.clear();
        const save = this.ctx.state.save;
        for (const def of this.ctx.state.allAchievements()) {
            const claimed = save.achievements.includes(def.id);
            const claimable = !claimed && def.condition(save);
            this.list.addItem(this.buildRow(def, claimed, claimable), ROW_H, 16);
        }
        this.list.scrollToTop();
    }

    private buildRow(def: AchievementDef, claimed: boolean, claimable: boolean) {
        const row = createUINode('ach-row', this.list!.node, 0, 0, 690, ROW_H);
        createPanel(row, 0, 0, 690, ROW_H, { fill: col(HEX.panel), radius: 20 });

        createLabel(row, def.name, -315, 52, {
            fontSize: FONT.body,
            bold: true,
            color: col(claimed ? HEX.textDim : HEX.text),
            anchorX: 0,
            align: Label.HorizontalAlign.LEFT,
        });
        createLabel(row, def.description, -315, 14, {
            fontSize: FONT.small,
            color: col(HEX.textDim),
            anchorX: 0,
            align: Label.HorizontalAlign.LEFT,
        });

        // 进度条
        const progress = def.progress(this.ctx.state.save);
        const barW = 300;
        const bar = createUINode('bar', row, -315 + barW / 2, -38, barW, 16);
        drawPanel(bar, barW, 16, { fill: col(HEX.panelLight), radius: 8 });
        const ratio = progress.target > 0 ? progress.current / progress.target : 0;
        if (ratio > 0) {
            const fillW = Math.max(16, barW * Math.min(1, ratio));
            const fillNode = createUINode('fill', row, -315 + fillW / 2, -38, fillW, 16);
            drawPanel(fillNode, fillW, 16, {
                fill: col(claimable || claimed ? HEX.good : HEX.primary),
                radius: 8,
            });
        }
        createLabel(row, `${progress.current}/${progress.target}`, -315 + barW + 60, -38, {
            fontSize: FONT.tiny,
            color: col(HEX.textDim),
        });

        // 奖励 + 操作按钮
        const rewardText = t('ach.reward', {
            pack: PACK_CONFIGS[def.reward.pack].name,
            count: def.reward.count,
        });
        createLabel(row, rewardText, 220, 52, {
            fontSize: FONT.tiny,
            color: col(HEX.gold),
        });
        const btn = new Button(row, 220, -28, {
            width: 180,
            height: 64,
            text: claimed ? t('ach.claimed') : claimable ? t('ach.claim') : t('ach.locked'),
            fontSize: FONT.small,
            fill: claimable ? HEX.primary : HEX.panelLight,
            pressedFill: claimable ? HEX.primaryDark : HEX.panelLight,
            textColor: claimable ? HEX.text : HEX.textDim,
            radius: 14,
            onTap: () => {
                if (claimable) this.claim(def);
            },
        });
        btn.setEnabled(claimable);
        return row;
    }

    private claim(def: AchievementDef): void {
        const claimed = this.ctx.state.claim([def]);
        if (claimed.length === 0) return;
        Toast.show(
            t('ach.claim.toast', {
                pack: PACK_CONFIGS[def.reward.pack].name,
                count: def.reward.count,
            }),
        );
        this.rebuild();
    }
}
