import { fragmentShader, vertexShader } from './shader';

/** Наведення ледь торкається тканини, натискання продавлює її. */
const TOUCH_DEPTH = 0.2;
const PRESS_DEPTH = 1;
/** Навіть короткий клік має бути видно. */
const MIN_PRESS_MS = 150;
/** Наскільки палець тягне тканину, перш ніж зісковзнути. Те саме число, що в шейдері. */
const MAX_PULL = 60;

function compile(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
	const shader = gl.createShader(type);
	if (!shader) return null;
	gl.shaderSource(shader, source);
	gl.compileShader(shader);
	if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
	console.warn(gl.getShaderInfoLog(shader));
	return null;
}

function createProgram(gl: WebGLRenderingContext): WebGLProgram | null {
	const program = gl.createProgram();
	const vertex = compile(gl, gl.VERTEX_SHADER, vertexShader);
	const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentShader);
	if (!program || !vertex || !fragment) return null;
	gl.attachShader(program, vertex);
	gl.attachShader(program, fragment);
	gl.linkProgram(program);
	return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

/**
 * Малює тканину на canvas і стежить за курсором. Кадри йдуть лише поки щось рухається.
 * Повертає функцію, що все зупиняє. Без WebGL лишається звичайний колір фону.
 */
export function startKnit(canvas: HTMLCanvasElement, footerHeight: () => number): () => void {
	const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
	if (!gl) return () => {};
	const program = createProgram(gl);
	if (!program) return () => {};
	gl.useProgram(program);

	gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
	gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
	const position = gl.getAttribLocation(program, 'a_position');
	gl.enableVertexAttribArray(position);
	gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

	const uniform = (name: string) => gl.getUniformLocation(program, name);
	const uniforms = {
		res: uniform('u_res'),
		dpr: uniform('u_dpr'),
		dent: uniform('u_dent'),
		depth: uniform('u_depth'),
		seed: uniform('u_seed'),
		pull: uniform('u_pull'),
		footer: uniform('u_footer')
	};

	const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	const pointer = { x: -999, y: -999, over: false, down: false, downAt: 0 };
	const follow = { x: -999, y: -999 };
	const dent = { depth: 0, speed: 0 };
	/** Точка тканини під пальцем і те, наскільки її відтягнули. */
	const anchor = { x: 0, y: 0 };
	const pull = { x: 0, y: 0, vx: 0, vy: 0 };
	const seed = { x: 0, y: 0 };
	let dpr = 1;
	let frame = 0;

	/** Пружинить відтягнуту тканину; повертає, чи вона ще рухається. */
	function stretch(): boolean {
		let x = 0;
		let y = 0;
		if (pointer.down) {
			x = pointer.x - anchor.x;
			y = pointer.y - anchor.y;
			const length = Math.hypot(x, y);
			if (length > MAX_PULL) {
				x *= MAX_PULL / length;
				y *= MAX_PULL / length;
				anchor.x = pointer.x - x;
				anchor.y = pointer.y - y;
			}
		}
		pull.vx = (pull.vx + (x - pull.x) * 0.3) * 0.55;
		pull.vy = (pull.vy + (y - pull.y) * 0.3) * 0.55;
		pull.x += pull.vx;
		pull.y += pull.vy;
		return Math.hypot(pull.vx, pull.vy) > 0.05 || Math.hypot(x - pull.x, y - pull.y) > 0.3;
	}

	function draw(now: number): void {
		frame = 0;
		if (!gl) return;
		const held = pointer.down || (pointer.downAt > 0 && now - pointer.downAt < MIN_PRESS_MS);
		const target = held ? PRESS_DEPTH : pointer.over ? TOUCH_DEPTH : 0;
		// Пружина з тертям: тканина повертається швидко й без кругів, як натягнутий трикотаж.
		dent.speed = (dent.speed + (target - dent.depth) * 0.17) * 0.68;
		dent.depth += dent.speed;
		// Натиснутий палець не відстає від курсора, легкий дотик — трохи.
		const ease = held ? 0.6 : 0.22;
		follow.x += (pointer.x - follow.x) * ease;
		follow.y += (pointer.y - follow.y) * ease;
		const stretching = stretch();

		gl.uniform2f(uniforms.res, window.innerWidth, window.innerHeight);
		gl.uniform1f(uniforms.dpr, dpr);
		gl.uniform2f(uniforms.dent, follow.x, follow.y);
		gl.uniform1f(uniforms.depth, dent.depth);
		gl.uniform2f(uniforms.seed, seed.x, seed.y);
		gl.uniform2f(uniforms.pull, pull.x, pull.y);
		gl.uniform1f(uniforms.footer, footerHeight());
		gl.drawArrays(gl.TRIANGLES, 0, 3);

		const moving =
			held ||
			stretching ||
			Math.abs(pointer.x - follow.x) > 0.3 ||
			Math.abs(pointer.y - follow.y) > 0.3 ||
			Math.abs(target - dent.depth) > 0.003 ||
			Math.abs(dent.speed) > 0.002;
		if (moving) schedule();
	}

	function schedule(): void {
		if (!frame) frame = requestAnimationFrame(draw);
	}

	function resize(): void {
		if (!gl) return;
		dpr = Math.min(window.devicePixelRatio || 1, 1.5);
		canvas.width = Math.round(window.innerWidth * dpr);
		canvas.height = Math.round(window.innerHeight * dpr);
		gl.viewport(0, 0, canvas.width, canvas.height);
		schedule();
	}

	function move(event: PointerEvent): void {
		pointer.x = event.clientX;
		pointer.y = window.innerHeight - event.clientY;
		if (!pointer.over) {
			follow.x = pointer.x;
			follow.y = pointer.y;
		}
		pointer.over = true;
		schedule();
	}

	function press(event: PointerEvent): void {
		if (event.button > 0) return;
		move(event);
		follow.x = pointer.x;
		follow.y = pointer.y;
		pointer.down = true;
		anchor.x = pointer.x;
		anchor.y = pointer.y;
		pointer.downAt = performance.now();
		// Складки щоразу лягають трохи інакше.
		seed.x = Math.random() * Math.PI * 2;
		seed.y = Math.random() * Math.PI * 2;
		schedule();
	}

	function release(event: PointerEvent): void {
		pointer.down = false;
		// Палець не «висить» над тканиною, як миша: відпустили — тканина випросталась.
		if (event.pointerType !== 'mouse') pointer.over = false;
		schedule();
	}

	function leave(): void {
		pointer.down = false;
		pointer.over = false;
		schedule();
	}

	const controller = new AbortController();
	const { signal } = controller;
	window.addEventListener('resize', resize, { signal });
	if (!still) {
		window.addEventListener('pointermove', move, { signal });
		window.addEventListener('pointerdown', press, { signal });
		window.addEventListener('pointerup', release, { signal });
		window.addEventListener('pointercancel', release, { signal });
		document.documentElement.addEventListener('pointerleave', leave, { signal });
	}
	resize();

	return () => {
		controller.abort();
		cancelAnimationFrame(frame);
	};
}
