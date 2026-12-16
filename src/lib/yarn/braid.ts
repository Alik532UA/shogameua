import { glyphs } from './glyphs';

export const GOLD = '#f2b526';
export const CREAM = '#efe8d8';

/** Один «виток» коси: місце на шнурі та пружинне зміщення від курсора. */
export interface Strand {
	x: number;
	y: number;
	angle: number;
	size: number;
	color: string;
	ox: number;
	oy: number;
	vx: number;
	vy: number;
}

const GAP = 24;
const PADDING = 14;

/** Розкладає «⚓ + слово» на витки. Повертає їх разом із розміром полотна в одиницях. */
export function layoutWord(word: string): { strands: Strand[]; width: number; height: number } {
	const strands: Strand[] = [];
	const chars = ['⚓', ...word];
	const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
	let left = PADDING;

	chars.forEach((char, index) => {
		const glyph = glyphs[char];
		if (!glyph) return;
		const color = char === '⚓' ? GOLD : CREAM;
		for (const d of glyph.paths) {
			path.setAttribute('d', d);
			const length = path.getTotalLength();
			const step = glyph.cord * 0.36;
			const count = Math.max(2, Math.round(length / step));
			for (let i = 0; i <= count; i++) {
				const at = (length * i) / count;
				const point = path.getPointAtLength(at);
				const before = path.getPointAtLength(Math.max(0, at - 1));
				const after = path.getPointAtLength(Math.min(length, at + 1));
				const tangent = Math.atan2(after.y - before.y, after.x - before.x);
				for (const side of [-1, 1]) {
					const offset = glyph.cord * 0.21 * side;
					strands.push({
						x: left + point.x - Math.sin(tangent) * offset,
						y: PADDING + point.y + Math.cos(tangent) * offset,
						angle: tangent - side * 0.62,
						size: glyph.cord,
						color,
						ox: 0,
						oy: 0,
						vx: 0,
						vy: 0
					});
				}
			}
		}
		left += glyph.width + (index === 0 ? GAP : GAP * 0.45);
	});

	return { strands, width: left - GAP * 0.45 + PADDING, height: 100 + PADDING * 2 };
}

function canvasOf(width: number, height: number) {
	const canvas = document.createElement('canvas');
	canvas.width = width;
	canvas.height = height;
	return { canvas, context: canvas.getContext('2d') };
}

function mix(hex: string, factor: number): string {
	const value = parseInt(hex.slice(1), 16);
	const channel = (shift: number) => Math.min(255, Math.round(((value >> shift) & 255) * factor));
	return `rgb(${channel(16)} ${channel(8)} ${channel(0)})`;
}

/** Виток пряжі: об'ємна крапля з волокнами. Малюється один раз на колір. */
export function strandSprite(color: string): HTMLCanvasElement {
	const { canvas, context } = canvasOf(160, 96);
	if (!context) return canvas;
	context.beginPath();
	context.ellipse(80, 48, 78, 45, 0, 0, Math.PI * 2);
	context.clip();
	const body = context.createLinearGradient(0, 0, 0, 96);
	body.addColorStop(0, mix(color, 1.12));
	body.addColorStop(0.4, mix(color, 1.02));
	body.addColorStop(1, mix(color, 0.56));
	context.fillStyle = body;
	context.fillRect(0, 0, 160, 96);
	context.lineWidth = 3;
	for (let i = -6; i < 14; i++) {
		context.strokeStyle = i % 2 ? 'rgb(255 255 255 / 0.22)' : 'rgb(60 40 10 / 0.2)';
		context.beginPath();
		context.moveTo(i * 15, 96);
		context.quadraticCurveTo(i * 15 + 40, 50, i * 15 + 62, 0);
		context.stroke();
	}
	context.strokeStyle = mix(color, 0.62);
	context.lineWidth = 5;
	context.beginPath();
	context.ellipse(80, 48, 77, 44, 0, 0, Math.PI * 2);
	context.stroke();
	return canvas;
}

/** М'яка тінь під витком. */
export function shadowSprite(): HTMLCanvasElement {
	const { canvas, context } = canvasOf(160, 96);
	if (!context) return canvas;
	const glow = context.createRadialGradient(80, 48, 0, 80, 48, 80);
	glow.addColorStop(0.35, 'rgb(3 16 40 / 0.34)');
	glow.addColorStop(1, 'rgb(3 16 40 / 0)');
	context.setTransform(1, 0, 0, 0.6, 0, 19);
	context.fillStyle = glow;
	context.fillRect(0, -32, 160, 160);
	return canvas;
}
