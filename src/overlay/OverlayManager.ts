import type { App } from 'obsidian';
import { TFile, getAllTags } from 'obsidian';
import type { GraphData, GraphNode } from '../types';
import type { AggregateRenderer } from '../render/AggregateRenderer';
import { getLang, t } from '../i18n';
import { isMarkdownFile } from '../data/graphFiles';
import {
	ADAPTIVE_TIER_PX,
	MAX_ADAPTIVE_SCAN,
	adaptiveLabelBudget,
	adaptiveLabelTier,
	labelBox,
	labelBoxesOverlap,
	type LabelBox,
} from './adaptiveLabels';



export interface OverlayCallbacks {
	openNote: (id: string) => void;
	focusNode: (index: number) => void;
	/** 卡片上的关联深度（默认一度，不起眼地切二度） */
	getSelectionDepth: () => 1 | 2;
	onSelectionDepth: (depth: 1 | 2) => void;
}

/**
 * DOM 浮层（NASA 模式：标签和卡片不进画布）。
 * 默认模式保持固定枢纽硬预算；缩放标签模式（可选，默认关闭）低频节流重选可见标签、
 * 限制单轮扫描上限并复用 DOM 节点池，聚焦/Tag Lens 下自动跳过被调暗的背景节点。
 */
export class OverlayManager {
	private root: HTMLElement;
	private hubEls: { index: number; el: HTMLElement }[] = [];
	private labelPool: HTMLElement[] = [];
	private neighborEls: { index: number; el: HTMLElement }[] = [];
	private hoverEl: HTMLElement;
	private hoverIndex = -1;
	private card: HTMLElement;
	private cardIndex = -1;
	private cardCollapsed = false;
	private cardPos: { x: number; y: number } | null = null; // 手动拖动后的位置（null=跟随节点）
	private data: GraphData = { nodes: [], links: [] };
	private graphRadius = 200;
	private snippetToken = 0;
	private hubBudget = 14;
	private neighborBudget = 20;
	private mobileCard = false;
	private adaptiveLabels = false;
	private rankedLabels: { index: number; node: GraphNode }[] = [];
	private lastAdaptiveRefresh = -Infinity;
	private focusFilter: ((index: number) => boolean) | null = null;

	constructor(
		parent: HTMLElement,
		private app: App,
		private renderer: AggregateRenderer,
		private cb: OverlayCallbacks,
	) {
		this.root = parent.createDiv({ cls: 'gx-overlay' });
		this.hoverEl = this.root.createDiv({ cls: 'gx-label gx-label-hover' });
		this.hoverEl.hide();
		this.card = this.root.createDiv({ cls: 'gx-card' });
		this.card.hide();
	}

	/** 质量档位预算；卡片切底部抽屉模式（移动端） */
	setBudgets(hub: number, neighbor: number, mobileCard: boolean): void {
		this.hubBudget = hub;
		this.neighborBudget = neighbor;
		this.mobileCard = mobileCard;
		this.rebuildHubLabels();
	}

	setData(data: GraphData, graphRadius: number): void {
		this.data = data;
		this.graphRadius = graphRadius;
		this.rankedLabels = [...data.nodes.entries()]
			.filter(([, n]) => !n.unresolved)
			.sort((a, b) => b[1].degree - a[1].degree || a[1].name.localeCompare(b[1].name))
			.map(([index, node]) => ({ index, node }));
		this.rebuildHubLabels();
		// 数据重建后旧索引失效，清掉依赖索引的状态
		this.setHover(-1);
		this.setSelection(-1, new Set());
	}

	setAdaptiveLabels(enabled: boolean): void {
		if (this.adaptiveLabels === enabled) return;
		this.adaptiveLabels = enabled;
		this.rebuildHubLabels();
	}

	/** 聚焦模式或 Tag Lens 激活时传入可见性谓词，避免被调暗的背景节点标签干扰焦点。 */
	setFocusFilter(predicate: ((index: number) => boolean) | null): void {
		this.focusFilter = predicate;
		this.lastAdaptiveRefresh = -Infinity;
	}

	private clearLabelTiers(el: HTMLElement): void {
		el.removeClass('gx-label-major', 'gx-label-t0', 'gx-label-t1', 'gx-label-t2', 'gx-label-t3', 'gx-label-t4');
	}

	private acquireHubEl(text: string): HTMLElement {
		const el = this.labelPool.pop() ?? this.root.createDiv({ cls: 'gx-label gx-label-hub' });
		el.setText(text);
		el.show();
		return el;
	}

	private releaseHubEl(el: HTMLElement): void {
		this.clearLabelTiers(el);
		el.hide();
		this.labelPool.push(el);
	}

	private rebuildHubLabels(): void {
		for (const h of this.hubEls) this.releaseHubEl(h.el);
		this.hubEls = [];
		this.lastAdaptiveRefresh = -Infinity;
		if (this.adaptiveLabels) return;
		this.hubEls = this.rankedLabels.slice(0, this.hubBudget).map(({ index, node }) => ({
			index,
			el: this.acquireHubEl(node.name),
		}));
	}

	/** 低频（120ms）节流重选可见标签；单轮扫描有硬上限且复用 DOM 节点池，位置仍每帧更新。 */
	private refreshAdaptiveLabels(w: number, h: number, cameraDistance: number, now: number): void {
		if (!this.adaptiveLabels || now - this.lastAdaptiveRefresh < 120) return;
		this.lastAdaptiveRefresh = now;
		const overviewDistance = Math.max(this.graphRadius * 2.6, 1);
		const zoom = overviewDistance / Math.max(cameraDistance, 1);
		const budget = adaptiveLabelBudget(this.rankedLabels.length, this.hubBudget, zoom);
		const excluded = new Set(this.neighborEls.map((e) => e.index));
		if (this.hoverIndex >= 0) excluded.add(this.hoverIndex);
		if (this.cardIndex >= 0) excluded.add(this.cardIndex);

		const occupied: LabelBox[] = [];
		const selected: { index: number; node: GraphNode; major: boolean; tier: 0 | 1 | 2 | 3 | 4 }[] = [];
		const maxDegree = this.rankedLabels[0]?.node.degree ?? 1;
		const scanCap = Math.min(this.rankedLabels.length, MAX_ADAPTIVE_SCAN);
		for (let rank = 0; rank < scanCap && selected.length < budget; rank++) {
			const candidate = this.rankedLabels[rank];
			if (!candidate || excluded.has(candidate.index)) continue;
			if (this.focusFilter && !this.focusFilter(candidate.index)) continue;
			const p = this.renderer.projectNode(candidate.index, w, h);
			if (p.behind || p.x < 4 || p.x > w - 4 || p.y < 30 || p.y > h - 4) continue;
			const tier = adaptiveLabelTier(candidate.node.degree, maxDegree);
			const box = labelBox(candidate.node.name, p.x, p.y, ADAPTIVE_TIER_PX[tier]);
			if (occupied.some((other) => labelBoxesOverlap(box, other))) continue;
			occupied.push(box);
			selected.push({ ...candidate, major: rank < this.hubBudget, tier });
		}

		const previous = new Map(this.hubEls.map((item) => [item.index, item.el]));
		this.hubEls = selected.map(({ index, node, major, tier }) => {
			const el = previous.get(index) ?? this.acquireHubEl(node.name);
			previous.delete(index);
			this.clearLabelTiers(el);
			el.addClass(`gx-label-t${tier}`);
			if (major) el.addClass('gx-label-major');
			return { index, el };
		});
		for (const el of previous.values()) this.releaseHubEl(el);
	}

	setHover(index: number): void {
		this.hoverIndex = index;
		if (index < 0) {
			this.hoverEl.hide();
			return;
		}
		const node = this.data.nodes[index];
		if (!node) return;
		this.hoverEl.setText(node.name);
		this.hoverEl.show();
	}

	/**
	 * 自适应底部留白（M4.1）：实测 .mobile-navbar 与画布的重叠像素。
	 * 官方未暴露 navbar 高度变量，且平板/隐藏设置/安卓变体下可能不存在——
	 * 运行时测量在所有形态下自适应：无 navbar 时为 0，不会多出空白。
	 */
	private refreshBottomInset(): void {
		let inset = 0;
		const navbar = activeDocument.querySelector('.mobile-navbar');
		if (navbar) {
			const nb = navbar.getBoundingClientRect();
			const ce = this.root.getBoundingClientRect();
			inset = Math.max(0, Math.round(ce.bottom - nb.top));
		}
		this.root.setCssProps({ '--gx-bottom-inset': `${inset}px` });
	}

	/** 选中：邻居标签 + 卡片；index<0 清空 */
	setSelection(index: number, neighbors: Set<number>): void {
		for (const e of this.neighborEls) e.el.remove();
		this.neighborEls = [];
		if (index !== this.cardIndex) this.cardPos = null; // 选了新节点 → 卡片重新跟随；同节点（改深度）保留拖动位置
		this.cardIndex = index;
		if (index < 0) {
			this.card.hide();
			return;
		}
		const byDegree = [...neighbors]
			.filter((i) => i !== index)
			.sort((a, b) => (this.data.nodes[b]?.degree ?? 0) - (this.data.nodes[a]?.degree ?? 0))
			.slice(0, this.neighborBudget);
		this.neighborEls = byDegree.map((i) => ({
			index: i,
			el: this.root.createDiv({ cls: 'gx-label gx-label-neighbor', text: this.data.nodes[i]?.name ?? '' }),
		}));
		const node = this.data.nodes[index];
		if (node) {
			if (this.mobileCard) {
				this.refreshBottomInset();
				// 移除桌面定位残留的内联 transform → CSS 底部抽屉定位靠选择器特异性接管（免 !important）
				this.card.style.removeProperty('transform');
			}
			this.buildCard(node, index);
		}
	}

	private buildCard(node: GraphNode, index: number): void {
		this.card.empty();
		this.card.show();
		this.card.toggleClass('is-collapsed', this.cardCollapsed);

		// —— 头部：标题 + 收起（拖拽把手，可移动整张卡）——
		const head = this.card.createDiv({ cls: 'gx-card-head' });
		head.createDiv({ cls: 'gx-card-title', text: node.name });
		const collapseBtn = head.createEl('button', { cls: 'gx-card-collapse', text: this.cardCollapsed ? '+' : '–' });
		collapseBtn.addEventListener('click', (e) => {
			e.stopPropagation();
			this.cardCollapsed = !this.cardCollapsed;
			this.card.toggleClass('is-collapsed', this.cardCollapsed);
			collapseBtn.setText(this.cardCollapsed ? '+' : '–');
		});
		if (!this.mobileCard) this.bindCardDrag(head);

		// —— 主体（可收起）——
		const body = this.card.createDiv({ cls: 'gx-card-body' });
		const meta = body.createDiv({ cls: 'gx-card-meta' });
		const dot = meta.createSpan({ cls: 'gx-card-dot' });
		dot.style.background = this.renderer.nodeColorHex(index);
		meta.createSpan({
			text: node.tag
				? t('card.tag')
				: node.unresolved
					? t('card.unresolved')
					: node.id.includes('/')
						? node.id.slice(0, node.id.lastIndexOf('/'))
						: t('card.root'),
		});

		const file = node.unresolved || node.tag ? null : this.app.vault.getAbstractFileByPath(node.id);
		const tfile = file instanceof TFile ? file : null;
		const markdownFile = tfile && isMarkdownFile(tfile) ? tfile : null;

		if (markdownFile) {
			const cache = this.app.metadataCache.getFileCache(markdownFile);
			const tags = cache ? (getAllTags(cache) ?? []) : [];
			if (tags.length > 0) {
				const tagRow = body.createDiv({ cls: 'gx-card-tags' });
				for (const t of tags.slice(0, 5)) tagRow.createSpan({ cls: 'gx-card-tag', text: t });
			}
		}

		const stats = body.createDiv({ cls: 'gx-card-stats' });
		// 用原生 Intl 而非 obsidian 的 moment（后者类型松散会触发 no-unsafe-* 告警）
		const mdate = tfile
			? ` · ${new Date(tfile.stat.mtime).toLocaleDateString(getLang() === 'zh' ? 'zh-CN' : 'en', { year: 'numeric', month: 'short', day: 'numeric' })}`
			: '';
		// 标签节点：显示「N 篇笔记」（= 带此 tag 的笔记数）而非反链/出链
		stats.setText(node.tag ? t('card.tagNotes', { n: node.degree }) : t('card.stats', { in: node.inDegree, out: node.outDegree }) + mdate);

		if (markdownFile) {
			const snippetEl = body.createDiv({ cls: 'gx-card-snippet', text: '…' });
			const token = ++this.snippetToken;
			void this.app.vault.cachedRead(markdownFile).then((text) => {
				if (token !== this.snippetToken) return; // 已切换选中，丢弃过期结果
				snippetEl.setText(stripMarkdown(text).slice(0, 120) || t('card.empty'));
			});
		}

		const actions = body.createDiv({ cls: 'gx-card-actions' });
		if (!node.unresolved && !node.tag) {
			const openBtn = actions.createEl('button', { text: t('card.open') });
			openBtn.addEventListener('click', () => this.cb.openNote(node.id));
		}
		const focusBtn = actions.createEl('button', { text: t('card.focus') });
		focusBtn.addEventListener('click', () => this.cb.focusNode(index));

		// 关联深度：低优先级，卡片底部一行不起眼的一度/二度切换
		const depthRow = body.createDiv({ cls: 'gx-card-depth' });
		depthRow.createSpan({ cls: 'gx-card-depth-label', text: t('card.links') });
		const mini = depthRow.createDiv({ cls: 'gx-card-depth-mini' });
		const cur = this.cb.getSelectionDepth();
		const mkDepth = (depth: 1 | 2, label: string) => {
			const b = mini.createEl('button', { text: label });
			b.toggleClass('is-on', cur === depth);
			b.addEventListener('click', () => this.cb.onSelectionDepth(depth));
		};
		mkDepth(1, t('card.d1'));
		mkDepth(2, t('card.d2'));
	}

	/** 卡片可拖动：拖头部把手，设手动位置；update() 不再自动跟随节点 */
	private bindCardDrag(handle: HTMLElement): void {
		handle.addEventListener('pointerdown', (e) => {
			if ((e.target as HTMLElement).closest('button')) return; // 收起按钮不触发拖动
			e.preventDefault();
			handle.setPointerCapture(e.pointerId);
			const rootRect = this.root.getBoundingClientRect();
			const cardRect = this.card.getBoundingClientRect();
			const baseX = cardRect.left - rootRect.left;
			const baseY = cardRect.top - rootRect.top;
			const startX = e.clientX;
			const startY = e.clientY;
			const move = (ev: PointerEvent) => {
				this.cardPos = { x: baseX + (ev.clientX - startX), y: baseY + (ev.clientY - startY) };
				this.card.style.transform = `translate3d(${this.cardPos.x}px, ${this.cardPos.y}px, 0)`;
			};
			const up = (ev: PointerEvent) => {
				handle.releasePointerCapture(ev.pointerId);
				handle.removeEventListener('pointermove', move);
				handle.removeEventListener('pointerup', up);
			};
			handle.addEventListener('pointermove', move);
			handle.addEventListener('pointerup', up);
		});
	}

	/** 每帧：投影所有被追踪节点，translate3d 定位（GPU 合成，无重排） */
	update(w: number, h: number, cameraDistance = this.graphRadius * 2.6, now = performance.now()): void {
		this.refreshAdaptiveLabels(w, h, cameraDistance, now);
		const far = this.graphRadius * 2.6;
		const near = this.graphRadius * 1.2;
		for (const { index, el } of this.hubEls) {
			if (this.focusFilter && !this.focusFilter(index)) {
				el.setCssProps({ opacity: '0' });
				continue;
			}
			const p = this.renderer.projectNode(index, w, h);
			if (p.behind || p.x < 0 || p.x > w || p.y < 0 || p.y > h) {
				el.setCssProps({ opacity: '0' });
				continue;
			}
			const dist = this.renderer.cameraDistanceTo(index);
			const a = this.adaptiveLabels
				? el.hasClass('gx-label-major')
					? 0.96
					: 0.82
				: Math.min(Math.max((far - dist) / (far - near), 0), 1);
			el.style.opacity = a.toFixed(2);
			el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${(p.y - 14).toFixed(1)}px, 0)`;
		}
		for (const { index, el } of this.neighborEls) {
			const p = this.renderer.projectNode(index, w, h);
			el.style.opacity = p.behind ? '0' : '0.85';
			if (!p.behind) el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${(p.y - 12).toFixed(1)}px, 0)`;
		}
		if (this.hoverIndex >= 0) {
			const p = this.renderer.projectNode(this.hoverIndex, w, h);
			if (!p.behind) this.hoverEl.style.transform = `translate3d(${p.x.toFixed(1)}px, ${(p.y - 18).toFixed(1)}px, 0)`;
		}
		if (this.cardIndex >= 0 && !this.mobileCard && !this.cardPos) {
			// 未手动拖动时才自动跟随节点投影
			const p = this.renderer.projectNode(this.cardIndex, w, h);
			if (!p.behind) {
				const flip = p.x + 296 > w;
				const x = flip ? p.x - 296 : p.x + 16;
				const y = Math.min(Math.max(p.y - 40, 12), Math.max(h - this.card.clientHeight - 12, 12));
				this.card.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
			}
		}
	}

	dispose(): void {
		this.root.remove();
		this.hubEls = [];
		this.labelPool = [];
		this.neighborEls = [];
		this.focusFilter = null;
	}
}

function stripMarkdown(text: string): string {
	return text
		.replace(/^---\n[\s\S]*?\n---\n?/, '') // frontmatter
		.replace(/!?\[\[([^\]|]+)(\|[^\]]+)?\]\]/g, '$1')
		.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
		.replace(/[#*`>~_]|---/g, '')
		.replace(/\s+/g, ' ')
		.trim();
}
