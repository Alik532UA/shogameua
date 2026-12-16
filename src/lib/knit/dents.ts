/** Вм'ятини від пальця: поки тиснуть — росте й тягнеться, далі поволі випростується. */

export const DENTS = 16;
/** Стільки тканина повертається після того, як палець прибрали. */
const RECOVER_MS = 2000;
/** Навіть короткий клік має бути видно. */
const MIN_PRESS_MS = 150;
/** Наскільки палець тягне тканину, перш ніж зісковзнути. Те саме число, що в шейдері. */
const MAX_PULL = 60;

interface Dent {
	x: number;
	y: number;
	depth: number;
	speed: number;
	pullX: number;
	pullY: number;
	pullSpeedX: number;
	pullSpeedY: number;
	/** Від нього залежить, як лягають складки. */
	seed: number;
	pressedAt: number;
	releasedAt: number;
	releasedDepth: number;
}

export interface Point {
	x: number;
	y: number;
}

export function createDents() {
	const dents: Dent[] = [];
	/** Точка тканини, прихоплена пальцем. */
	const anchor = { x: 0, y: 0 };
	let held: Dent | null = null;
	let down = false;

	const places = new Float32Array(DENTS * 4);
	const pulls = new Float32Array(DENTS * 2);

	function press(at: Point, now: number): void {
		if (dents.length === DENTS) dents.shift();
		held = {
			x: at.x,
			y: at.y,
			depth: 0,
			speed: 0,
			pullX: 0,
			pullY: 0,
			pullSpeedX: 0,
			pullSpeedY: 0,
			seed: Math.random() * Math.PI * 2,
			pressedAt: now,
			releasedAt: 0,
			releasedDepth: 0
		};
		dents.push(held);
		anchor.x = at.x;
		anchor.y = at.y;
		down = true;
	}

	function release(): void {
		down = false;
	}

	function drag(dent: Dent, pointer: Point): void {
		let x = pointer.x - anchor.x;
		let y = pointer.y - anchor.y;
		const length = Math.hypot(x, y);
		if (length > MAX_PULL) {
			x *= MAX_PULL / length;
			y *= MAX_PULL / length;
			anchor.x = pointer.x - x;
			anchor.y = pointer.y - y;
		}
		dent.pullSpeedX = (dent.pullSpeedX + (x - dent.pullX) * 0.3) * 0.55;
		dent.pullSpeedY = (dent.pullSpeedY + (y - dent.pullY) * 0.3) * 0.55;
		dent.pullX += dent.pullSpeedX;
		dent.pullY += dent.pullSpeedY;
		dent.x += (pointer.x - dent.x) * 0.6;
		dent.y += (pointer.y - dent.y) * 0.6;
	}

	/** Крок на один кадр. */
	function update(pointer: Point, now: number): void {
		if (held) {
			held.speed = (held.speed + (1 - held.depth) * 0.17) * 0.68;
			held.depth += held.speed;
			if (down) drag(held, pointer);
			else if (now - held.pressedAt >= MIN_PRESS_MS) {
				held.releasedAt = now;
				held.releasedDepth = held.depth;
				held = null;
			}
		}
		for (let i = dents.length - 1; i >= 0; i--) {
			const dent = dents[i];
			if (!dent?.releasedAt) continue;
			const t = Math.min(1, (now - dent.releasedAt) / RECOVER_MS);
			dent.depth = dent.releasedDepth * (1 - t * t * (3 - 2 * t));
			if (t === 1) dents.splice(i, 1);
		}
		places.fill(0);
		pulls.fill(0);
		dents.forEach((dent, i) => {
			places.set([dent.x, dent.y, dent.depth, dent.seed], i * 4);
			pulls.set([dent.pullX, dent.pullY], i * 2);
		});
	}

	/** Наскільки точка лежить у вм'ятині: там опуклість від курсора ще не повертається. */
	function cover(at: Point): number {
		return dents.reduce((sum, dent) => {
			const distance = Math.hypot(at.x - dent.x, at.y - dent.y);
			return Math.min(1, sum + dent.depth * Math.exp(-((distance / 150) ** 2)));
		}, 0);
	}

	return {
		press,
		release,
		update,
		cover,
		places,
		pulls,
		get active() {
			return dents.length > 0;
		},
		get pressing() {
			return held !== null;
		}
	};
}
