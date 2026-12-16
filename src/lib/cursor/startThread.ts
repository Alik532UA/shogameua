/** Нитка, що тягнеться за курсором: ланцюжок точок із вагою, закріплений у вушку голки. */

const POINTS = 16;
const SEGMENT = 6;
const GRAVITY = 0.45;

/** Де нитка виходить із курсора, відносно його гарячої точки. */
const NEEDLE_EYE = 22;
const HOOK_LOOP = 5;

interface Point {
	x: number;
	y: number;
	lastX: number;
	lastY: number;
}

export function startThread(canvas: HTMLCanvasElement): () => void {
	const context = canvas.getContext('2d');
	if (!context || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};

	const points: Point[] = [];
	const anchor = { x: 0, y: 0 };
	let shown = false;
	let frame = 0;

	function hide(): void {
		shown = false;
		cancelAnimationFrame(frame);
		frame = 0;
		context?.clearRect(0, 0, window.innerWidth, window.innerHeight);
	}

	function resize(): void {
		const ratio = window.devicePixelRatio || 1;
		canvas.width = Math.round(window.innerWidth * ratio);
		canvas.height = Math.round(window.innerHeight * ratio);
		context?.setTransform(ratio, 0, 0, ratio, 0, 0);
		hide();
	}

	/** Крок фізики; повертає найбільше зміщення, щоб знати, коли зупинитись. */
	function simulate(): number {
		let fastest = 0;
		const before = points.map((point) => ({ x: point.x, y: point.y }));
		for (const [i, point] of points.entries()) {
			if (i === 0) continue;
			const vx = (point.x - point.lastX) * 0.86;
			const vy = (point.y - point.lastY) * 0.86;
			point.lastX = point.x;
			point.lastY = point.y;
			point.x += vx;
			point.y += vy + GRAVITY;
		}
		for (let pass = 0; pass < 6; pass++) {
			let previous = anchor;
			for (const [i, point] of points.entries()) {
				if (i === 0) {
					point.x = anchor.x;
					point.y = anchor.y;
				} else {
					const dx = point.x - previous.x;
					const dy = point.y - previous.y;
					const length = Math.hypot(dx, dy) || 1;
					point.x = previous.x + (dx / length) * SEGMENT;
					point.y = previous.y + (dy / length) * SEGMENT;
				}
				previous = point;
			}
		}
		for (const [i, point] of points.entries()) {
			const old = before[i];
			if (old) fastest = Math.max(fastest, Math.hypot(point.x - old.x, point.y - old.y));
		}
		return fastest;
	}

	function stroke(color: string, width: number, dash: number[]): void {
		if (!context) return;
		context.beginPath();
		context.moveTo(anchor.x, anchor.y);
		for (let i = 1; i < points.length - 1; i++) {
			const a = points[i];
			const b = points[i + 1];
			if (a && b) context.quadraticCurveTo(a.x, a.y, (a.x + b.x) / 2, (a.y + b.y) / 2);
		}
		context.strokeStyle = color;
		context.lineWidth = width;
		context.lineCap = 'round';
		context.setLineDash(dash);
		context.stroke();
	}

	function draw(): void {
		frame = 0;
		if (!context || !shown) return;
		const fastest = simulate();
		context.clearRect(0, 0, window.innerWidth, window.innerHeight);
		stroke('#8f1d1a', 4, []);
		stroke('#f4685a', 2.2, [5, 3]);
		if (fastest > 0.05) schedule();
	}

	function schedule(): void {
		if (!frame) frame = requestAnimationFrame(draw);
	}

	function move(event: PointerEvent): void {
		// На дотикових екранах курсора немає, тож і нитки теж.
		if (event.pointerType !== 'mouse') return hide();
		const clickable = event.target instanceof Element && event.target.closest('a, button');
		const offset = clickable ? HOOK_LOOP : NEEDLE_EYE;
		anchor.x = event.clientX + offset;
		anchor.y = event.clientY + offset;
		if (!shown) {
			points.length = 0;
			for (let i = 0; i < POINTS; i++) {
				const x = anchor.x + i * 2;
				const y = anchor.y + i * SEGMENT * 0.9;
				points.push({ x, y, lastX: x, lastY: y });
			}
			shown = true;
		}
		schedule();
	}

	const controller = new AbortController();
	const { signal } = controller;
	window.addEventListener('resize', resize, { signal });
	window.addEventListener('pointermove', move, { signal });
	document.documentElement.addEventListener('pointerleave', hide, { signal });
	resize();

	return () => {
		controller.abort();
		cancelAnimationFrame(frame);
	};
}
