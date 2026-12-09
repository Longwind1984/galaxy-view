import { describe, expect, it } from 'vitest';
import {
	ADAPTIVE_TIER_PX,
	adaptiveLabelBudget,
	adaptiveLabelFontSize,
	adaptiveLabelTier,
	estimateLabelWidth,
	labelBox,
	labelBoxesOverlap,
} from '../src/overlay/adaptiveLabels';

describe('adaptive labels (PR #16)', () => {
	it('starts with the hub budget and reveals more labels while zooming in', () => {
		expect(adaptiveLabelBudget(500, 14, 0.5)).toBe(14);
		expect(adaptiveLabelBudget(500, 14, 1)).toBe(14);
		expect(adaptiveLabelBudget(500, 14, 2)).toBe(39);
		expect(adaptiveLabelBudget(500, 14, 4)).toBe(90);
	});

	it('never exceeds the available nodes or the quality-tier safety cap', () => {
		expect(adaptiveLabelBudget(20, 14, 8)).toBe(20);
		expect(adaptiveLabelBudget(10_000, 14, 100)).toBe(112);
		expect(adaptiveLabelBudget(100, 0, 3)).toBe(0);
	});

	it('uses a logarithmic type scale and maps cleanly to 5 discrete CSS tiers', () => {
		expect(adaptiveLabelFontSize(0, 100)).toBe(10);
		expect(adaptiveLabelFontSize(9, 99)).toBeCloseTo(12.5, 1);
		expect(adaptiveLabelFontSize(100, 100)).toBe(15);
		expect(adaptiveLabelFontSize(10_000, 100)).toBe(15);

		expect(adaptiveLabelTier(0, 100)).toBe(0);
		expect(adaptiveLabelTier(100, 100)).toBe(4);
		expect(ADAPTIVE_TIER_PX[adaptiveLabelTier(100, 100)]).toBe(15);
	});

	it('accounts for CJK full-width characters when estimating width and overlap', () => {
		expect(estimateLabelWidth('第一性原理', 12)).toBeGreaterThan(estimateLabelWidth('abcde', 12));
		const first = labelBox('Main hub', 100, 100);
		expect(labelBoxesOverlap(first, labelBox('Nearby', 110, 100))).toBe(true);
		expect(labelBoxesOverlap(first, labelBox('Far away', 250, 100))).toBe(false);
		const zh = labelBox('《百年孤独》读书笔记', 200, 100, 14);
		expect(labelBoxesOverlap(zh, labelBox('《三体》', 280, 100, 14))).toBe(true);
	});
});
