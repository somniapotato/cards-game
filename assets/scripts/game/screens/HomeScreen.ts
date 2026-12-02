/**
 * 主页:资源栏(卡包数量 + 基础包回复倒计时)、卡包入口、概率公示入口、底部导航。
 */
import { Label } from 'cc';
import { PACK_CONFIGS, type PackType } from '../../core/config';
import type { GameContext } from '../GameContext';
import { t } from '../i18n';
import { col, FONT, HEX } from '../theme';
import { Button } from '../widgets/Button';
import { createBottomNav } from '../widgets/BottomNav';
import { Toast } from '../widgets/Toast';
import { createLabel, createPanel } from '../widgets/ui';
import { PackOpenScreen } from './PackOpenScreen';
import { ProbabilityScreen } from './ProbabilityScreen';
import { Screen } from './Screen';

const PACK_ORDER: readonly PackType[] = ['basic', 'heart', 'fate'];

export class HomeScreen extends Screen {
    private countLabels: Partial<Record<PackType, Label>> = {};
    private regenLabel: Label | null = null;

    constructor(ctx: GameContext) {
        super(ctx);
        this.build();
    }

    protected screenName(): string {
        return 'home';
    }

    build(): void {
        createLabel(this.node, t('app.title'), 0, 575, {
            fontSize: FONT.title,
            bold: true,
            color: col(HEX.primary),
        });
        createLabel(this.node, t('app.subtitle'), 0, 522, {
            fontSize: FONT.small,
            color: col(HEX.textDim),
        });

        this.buildResourceBar();
        this.buildPackEntries();

        new Button(this.node, 0, -355, {
            width: 320,
            height: 68,
            text: t('home.probability'),
            fontSize: FONT.body,
            fill: HEX.panelLight,
            pressedFill: HEX.disabled,
            onTap: () => this.ctx.screens.push(new ProbabilityScreen(this.ctx)),
        });

        createBottomNav(this.node, 'home', (tab) => this.ctx.screens.openTab(tab));
    }

    onShow(): void {
        this.refresh();
    }

    tick(): void {
        this.refresh();
    }

    private buildResourceBar(): void {
        const panel = createPanel(this.node, 0, 415, 690, 140, { fill: col(HEX.panel), radius: 20 });
        createLabel(panel, t('home.resourceTitle'), -320, 48, {
            fontSize: FONT.small,
            color: col(HEX.textDim),
            anchorX: 0,
            align: Label.HorizontalAlign.LEFT,
        });
        PACK_ORDER.forEach((pack, i) => {
            const x = -230 + i * 230;
            createLabel(panel, PACK_CONFIGS[pack].name, x, 12, {
                fontSize: FONT.small,
                color: col(HEX.textDim),
            });
            this.countLabels[pack] = createLabel(panel, '0', x, -22, {
                fontSize: FONT.header,
                bold: true,
                color: col(HEX.text),
            });
            if (pack === 'basic') {
                this.regenLabel = createLabel(panel, '', x, -52, {
                    fontSize: FONT.tiny,
                    color: col(HEX.gold),
                });
            }
        });
    }

    private buildPackEntries(): void {
        PACK_ORDER.forEach((pack, i) => {
            const cfg = PACK_CONFIGS[pack];
            const y = 195 - i * 200;
            const btn = new Button(this.node, 0, y, {
                width: 690,
                height: 170,
                text: '',
                fill: HEX.panel,
                pressedFill: HEX.panelLight,
                radius: 24,
                onTap: () => this.tryOpenPack(pack),
            });
            createLabel(btn.node, cfg.name, -310, 36, {
                fontSize: FONT.header,
                bold: true,
                color: col(HEX.text),
                anchorX: 0,
                align: Label.HorizontalAlign.LEFT,
            });
            createLabel(btn.node, cfg.description, -310, -12, {
                fontSize: FONT.small,
                color: col(HEX.textDim),
                anchorX: 0,
                align: Label.HorizontalAlign.LEFT,
            });
            createLabel(btn.node, t('home.openPack') + ' >', 250, 0, {
                fontSize: FONT.body,
                bold: true,
                color: col(HEX.primary),
            });
        });
    }

    private tryOpenPack(pack: PackType): void {
        if (this.ctx.state.save.packs[pack] <= 0) {
            Toast.show(t('home.noPack'));
            return;
        }
        this.ctx.screens.push(new PackOpenScreen(this.ctx, pack));
    }

    private refresh(): void {
        const packs = this.ctx.state.save.packs;
        for (const pack of PACK_ORDER) {
            const label = this.countLabels[pack];
            if (label) label.string = `× ${packs[pack]}`;
        }
        if (this.regenLabel) {
            const ms = this.ctx.state.msUntilNextBasic();
            this.regenLabel.string =
                ms <= 0
                    ? t('home.regen.full')
                    : t('home.regen.countdown', { time: formatMs(ms) });
        }
    }
}

function formatMs(ms: number): string {
    const total = Math.ceil(ms / 1000);
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
}
