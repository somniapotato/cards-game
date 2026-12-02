/**
 * 图鉴:收藏网格(头像缩略 + 稀有度边框 + 姓名),
 * 按稀有度 / 职业 / 标签筛选(模态选择器),点进详情。
 */
import { Label, Node } from 'cc';
import type { CollectionEntry } from '../../core/save/save';
import { RARITY_ORDER, type Rarity } from '../../core/scoring/score';
import type { GameContext } from '../GameContext';
import { t } from '../i18n';
import { createAvatar } from '../render/Avatar';
import { col, FONT, HEX, RARITY_HEX } from '../theme';
import { Button } from '../widgets/Button';
import { createBottomNav } from '../widgets/BottomNav';
import { showPicker, type PickerOption } from '../widgets/PickerModal';
import { ScrollList } from '../widgets/ScrollList';
import { createLabel, createPanel, createUINode } from '../widgets/ui';
import { CardDetailScreen } from './CardDetailScreen';
import { Screen } from './Screen';

const ALL = 'all';
const GRID_COLS = 3;
const CELL_W = 216;
const CELL_H = 300;
const CELL_GAP = 20;

export class CollectionScreen extends Screen {
    private rarityFilter: string = ALL;
    private occupationFilter: string = ALL;
    private tagFilter: string = ALL;
    private list: ScrollList | null = null;
    private countLabel: Label | null = null;
    private filterButtons: Button[] = [];

    constructor(ctx: GameContext) {
        super(ctx);
        this.build();
    }

    protected screenName(): string {
        return 'collection';
    }

    build(): void {
        createLabel(this.node, t('collection.title'), 0, 600, {
            fontSize: FONT.header,
            bold: true,
            color: col(HEX.text),
        });
        this.countLabel = createLabel(this.node, '', 0, 552, {
            fontSize: FONT.small,
            color: col(HEX.textDim),
        });

        this.buildFilterBar();

        this.list = new ScrollList(this.node, 0, -60, 700, 960);
        createBottomNav(this.node, 'collection', (tab) => this.ctx.screens.openTab(tab));
        this.rebuildList();
    }

    onShow(): void {
        // 从详情页返回时收藏状态可能变化,重建网格
        this.rebuildList();
    }

    private buildFilterBar(): void {
        const defs: { titleKey: 'collection.filter.rarity' | 'collection.filter.occupation' | 'collection.filter.tag'; x: number }[] = [
            { titleKey: 'collection.filter.rarity', x: -235 },
            { titleKey: 'collection.filter.occupation', x: 0 },
            { titleKey: 'collection.filter.tag', x: 235 },
        ];
        this.filterButtons = defs.map(
            (def) =>
                new Button(this.node, def.x, 495, {
                    width: 220,
                    height: 60,
                    text: '',
                    fontSize: FONT.tiny,
                    fill: HEX.panelLight,
                    pressedFill: HEX.disabled,
                    radius: 14,
                    onTap: () => this.openFilter(def.titleKey),
                }),
        );
    }

    private filterValue(kind: 'collection.filter.rarity' | 'collection.filter.occupation' | 'collection.filter.tag'): string {
        if (kind === 'collection.filter.rarity') return this.rarityFilter;
        if (kind === 'collection.filter.occupation') return this.occupationFilter;
        return this.tagFilter;
    }

    private openFilter(kind: 'collection.filter.rarity' | 'collection.filter.occupation' | 'collection.filter.tag'): void {
        let options: PickerOption[];
        if (kind === 'collection.filter.rarity') {
            options = [
                { label: t('filter.all'), value: ALL },
                ...RARITY_ORDER.map((r) => ({ label: r, value: r })),
            ];
        } else if (kind === 'collection.filter.occupation') {
            options = [
                { label: t('filter.all'), value: ALL },
                ...this.distinctOccupations().map((o) => ({ label: o.name, value: o.id })),
            ];
        } else {
            options = [
                { label: t('filter.all'), value: ALL },
                ...this.distinctTags().map((tag) => ({ label: tag, value: tag })),
            ];
        }
        showPicker(this.ctx.uiRoot, t(kind), options, this.filterValue(kind), (value) => {
            if (kind === 'collection.filter.rarity') this.rarityFilter = value;
            else if (kind === 'collection.filter.occupation') this.occupationFilter = value;
            else this.tagFilter = value;
            this.refreshFilterButtons();
            this.rebuildList();
        });
    }

    /** 收藏中出现过的职业(id → 名称,按名称排序) */
    private distinctOccupations(): { id: string; name: string }[] {
        const map = new Map<string, string>();
        for (const entry of this.ctx.state.save.collection) {
            const card = this.ctx.state.cardOf(entry);
            map.set(card.occupationId, card.occupationName);
        }
        return [...map.entries()]
            .map(([id, name]) => ({ id, name }))
            .sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'));
    }

    /** 收藏中出现过的标签文本 */
    private distinctTags(): string[] {
        const set = new Set<string>();
        for (const entry of this.ctx.state.save.collection) {
            const card = this.ctx.state.cardOf(entry);
            set.add(card.familyTag.text);
            for (const tag of [...card.personalityTags, ...card.lifeTags, ...card.emotionTags]) {
                set.add(tag.text);
            }
        }
        return [...set].sort((a, b) => a.localeCompare(b, 'zh-CN'));
    }

    private refreshFilterButtons(): void {
        const occName =
            this.occupationFilter === ALL
                ? t('filter.all')
                : (this.distinctOccupations().find((o) => o.id === this.occupationFilter)?.name ??
                  t('filter.all'));
        const texts = [
            `${t('collection.filter.rarity')}:${this.rarityFilter === ALL ? t('filter.all') : this.rarityFilter}`,
            `${t('collection.filter.occupation')}:${occName}`,
            `${t('collection.filter.tag')}:${this.tagFilter === ALL ? t('filter.all') : this.tagFilter}`,
        ];
        this.filterButtons.forEach((btn, i) => btn.setText(texts[i]));
    }

    private filteredEntries(): CollectionEntry[] {
        return this.ctx.state.save.collection.filter((entry) => {
            const card = this.ctx.state.cardOf(entry);
            if (this.rarityFilter !== ALL && card.rarity !== this.rarityFilter) return false;
            if (this.occupationFilter !== ALL && card.occupationId !== this.occupationFilter) return false;
            if (this.tagFilter !== ALL) {
                const tags = [
                    card.familyTag.text,
                    ...card.personalityTags.map((x) => x.text),
                    ...card.lifeTags.map((x) => x.text),
                    ...card.emotionTags.map((x) => x.text),
                ];
                if (!tags.includes(this.tagFilter)) return false;
            }
            return true;
        });
    }

    private rebuildList(): void {
        if (!this.list) return;
        this.refreshFilterButtons();
        this.list.clear();

        const entries = this.filteredEntries();
        this.countLabel!.string = t('collection.count', { count: entries.length });
        if (entries.length === 0) {
            const empty = createUINode('empty', this.list.node, 0, 0, 700, 200);
            createLabel(empty, t('collection.empty'), 0, 0, {
                fontSize: FONT.body,
                color: col(HEX.textDim),
            });
            this.list.addItem(empty, 200);
            return;
        }

        // 最新获得的排在前面
        const ordered = [...entries].reverse();
        for (let i = 0; i < ordered.length; i += GRID_COLS) {
            const row = createUINode('row', this.list.node, 0, 0, 700, CELL_H);
            ordered.slice(i, i + GRID_COLS).forEach((entry, j) => {
                const x = -CELL_W - CELL_GAP + j * (CELL_W + CELL_GAP);
                this.buildCell(row, entry, x);
            });
            this.list.addItem(row, CELL_H, CELL_GAP);
        }
        this.list.scrollToTop();
    }

    private buildCell(parent: Node, entry: CollectionEntry, x: number): void {
        const card = this.ctx.state.cardOf(entry);
        const rarityColor = RARITY_HEX[card.rarity];
        const cell = createPanel(parent, x, 0, CELL_W, CELL_H, {
            fill: col(HEX.panel),
            radius: 20,
            stroke: col(rarityColor),
            strokeWidth: 4,
        });
        const avatar = createAvatar(cell, card.seed, card.gender, 130);
        avatar.setPosition(0, 55, 0);
        createLabel(cell, card.name, 0, -45, {
            fontSize: FONT.small,
            bold: true,
            color: col(HEX.text),
        });
        createLabel(cell, `${card.rarity} · ${Math.round(card.totalScore)}`, 0, -85, {
            fontSize: FONT.tiny,
            color: col(rarityColor),
        });
        if (entry.favorite) {
            createLabel(cell, '★', CELL_W / 2 - 26, CELL_H / 2 - 26, {
                fontSize: FONT.body,
                color: col(HEX.gold),
            });
        }
        // 拖拽超过阈值则不视为点击(与 ScrollList 滚动共存)
        const entryId = entry.id;
        let startY = 0;
        let moved = false;
        cell.on(Node.EventType.TOUCH_START, (e) => {
            startY = e.getUILocation().y;
            moved = false;
        }, this);
        cell.on(Node.EventType.TOUCH_MOVE, (e) => {
            if (Math.abs(e.getUILocation().y - startY) > 20) moved = true;
        }, this);
        cell.on(Node.EventType.TOUCH_END, () => {
            if (!moved) this.ctx.screens.push(new CardDetailScreen(this.ctx, entryId));
        }, this);
    }
}
