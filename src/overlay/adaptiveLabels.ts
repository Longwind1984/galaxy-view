export interface LabelBox {
	left: number;
	top: number;
	right: number;
	bottom: number;
}

/** 离散字号档位对应的 px（与 styles.css `.gx-label-t0`..`.gx-label-t4` 对齐，避免 JS 注入 fontSize） */
export const ADAPTIVE_TIER_PX = [10, 11, 12.5, 14, 15] as const;

/** 每次 120ms 刷新最多扫描的候选节点数上限，防止 3k–10k 大库放大时主线程抖动 */
export const MAX_ADAPTIVE_SCAN = 600;

/**
 * 随镜头缩放动态放宽标签预算：`zoom = 1` 为总览视距，镜头拉近时平滑增加，
 * 受质量档 `overviewBudget * 8` 与可用节点数双重钳制。
 */
export function adaptiveLabelBudget(total: number, overviewBudget: number, zoom: number): number {
	const available = Math.max(Math.floor(total), 0);
	const base = Math.max(Math.floor(overviewBudget), 0);
	if (available === 0 || base === 0) return 0;
	const level = Math.max(Number.isFinite(zoom) ? zoom : 1, 1);
	const expanded = base + Math.round(base * 1.8 * (level - 1));
	return Math.min(available, expanded, base * 8);
}

/** 对数分级字号（px）：核心枢纽更醒目，普通节点保持克制。 */
export function adaptiveLabelFontSize(degree: number, maxDegree: number): number {
	const links = Math.max(Number.isFinite(degree) ? degree : 0, 0);
	const ceiling = Math.max(Number.isFinite(maxDegree) ? maxDegree : 1, 1);
	const importance = Math.min(Math.log1p(links) / Math.log1p(ceiling), 1);
	return 10 + importance * 5;
}

/** 映射到 0..4 离散字号档位，供 CSS class `.gx-label-t{tier}` 使用。 */
export function adaptiveLabelTier(degree: number, maxDegree: number): 0 | 1 | 2 | 3 | 4 {
	const px = adaptiveLabelFontSize(degree, maxDegree);
	const idx = Math.round(((px - 10) / 5) * 4);
	return Math.min(Math.max(idx, 0), 4) as 0 | 1 | 2 | 3 | 4;
}

/** 估算单行标签屏幕宽度（区分 CJK 全角与拉丁字符，防中文标题重叠）。 */
export function estimateLabelWidth(name: string, fontSize = 11): number {
	let units = 0;
	for (const ch of name) {
		const cp = ch.codePointAt(0) ?? 0;
		// CJK 统一表意文字、假名、谚文、全角标点与中文书名号
		units += cp >= 0x2e80 ? 1.05 : 0.59;
	}
	return Math.min(Math.max(units * fontSize + 12, 36), 280);
}

/** 估算单行标签在屏幕空间的包围盒（无须触发浏览器 layout 回流）。 */
export function labelBox(name: string, x: number, y: number, fontSize = 11): LabelBox {
	const width = estimateLabelWidth(name, fontSize);
	return {
		left: x - width / 2 - 4,
		right: x + width / 2 + 4,
		top: y - fontSize - 19,
		bottom: y - 7,
	};
}

export function labelBoxesOverlap(a: LabelBox, b: LabelBox): boolean {
	return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}
