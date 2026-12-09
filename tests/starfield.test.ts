import { describe, expect, it } from 'vitest';
import { buildFieldStars, buildStarfield, createStarDiscTexture, disposeStarfield, fieldStarSize } from '../src/render/starfield';

describe('starfield & fieldStars (#22 小库方块修复)', () => {
	it('大库保持 ~2.4 浮星尺寸，小库按体积比例收小不抢节点', () => {
		expect(fieldStarSize(450)).toBeCloseTo(2.34, 2);
		expect(fieldStarSize(80)).toBe(0.55); // 18 篇小库不会放大成满屏方块
		expect(fieldStarSize(2000)).toBe(2.8); // 超大库钳制上限
		expect(fieldStarSize(0)).toBeGreaterThanOrEqual(0.55);
	});

	it('createStarDiscTexture 生成中心不透明、四角透明的圆形径向纹理', () => {
		const tex = createStarDiscTexture();
		const bytes = tex.image.data as Uint8Array;
		// 中心像素 (16, 16) 接近 255，四角 (0, 0) 严格为 0 → 渲染为圆而非方块
		expect(bytes[(16 * 32 + 16) * 4 + 3]).toBeGreaterThan(240);
		expect(bytes[3]).toBe(0);
		tex.dispose();
	});

	it('buildFieldStars 与 buildStarfield 挂圆形贴图、启用 alphaTest 且随 volumeRadius 缩放', () => {
		const small = buildFieldStars(80, 0.25, 1);
		const large = buildFieldStars(450, 0.25, 1);
		expect(small.material.size).toBeLessThan(large.material.size);
		expect(small.material.alphaTest).toBeGreaterThan(0);
		expect(small.material.map).not.toBeNull();
		small.geometry.dispose();
		small.material.map?.dispose();
		small.material.dispose();
		large.geometry.dispose();
		large.material.map?.dispose();
		large.material.dispose();

		const sf = buildStarfield(400, 1);
		expect(sf.group.children.length).toBe(3);
		disposeStarfield(sf.group);
	});
});
