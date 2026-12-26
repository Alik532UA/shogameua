import { createDents } from './dents';
import { createOdesaTextures } from './odesaTexture';
import { fragmentShader, vertexShader } from './shader';

export type KnitTheme = 'dark' | 'light';

export interface KnitHandle {
	setTheme: (theme: KnitTheme) => void;
	destroy: () => void;
}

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
export function startKnit(
	canvas: HTMLCanvasElement,
	footerHeight: () => number,
	initialTheme: KnitTheme = 'dark',
	landSrc = '/images/odesa-land.png',
	roadsSrc = '/images/odesa-roads.png'
): KnitHandle {
	const noop: KnitHandle = { setTheme() {}, destroy() {} };
	const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
	if (!gl) return noop;
	const program = createProgram(gl);
	if (!program) return noop;
	gl.useProgram(program);

	let scheduleRef = () => {};
	const mapTextures = createOdesaTextures(gl, landSrc, roadsSrc, () => scheduleRef());
	gl.activeTexture(gl.TEXTURE0);
	gl.bindTexture(gl.TEXTURE_2D, mapTextures.land);
	gl.activeTexture(gl.TEXTURE1);
	gl.bindTexture(gl.TEXTURE_2D, mapTextures.rope);

	gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
	gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
	const position = gl.getAttribLocation(program, 'a_position');
	gl.enableVertexAttribArray(position);
	gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

	const uniform = (name: string) => gl.getUniformLocation(program, name);
	const uniforms = {
		res: uniform('u_res'),
		dpr: uniform('u_dpr'),
		mouse: uniform('u_mouse'),
		drag: uniform('u_drag'),
		hover: uniform('u_hover'),
		dents: uniform('u_dents'),
		pulls: uniform('u_pulls'),
		footer: uniform('u_footer'),
		light: uniform('u_light'),
		landMap: uniform('u_landMap'),
		ropeMap: uniform('u_ropeMap')
	};
	gl.uniform1i(uniforms.landMap, 0);
	gl.uniform1i(uniforms.ropeMap, 1);

	let lightTarget = initialTheme === 'light' ? 1 : 0;
	let lightNow = lightTarget;

	const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	const pointer = { x: -999, y: -999, over: false };
	const follow = { x: -999, y: -999, hover: 0 };
	const dents = createDents();
	let dpr = 1;
	let frame = 0;

	function draw(now: number): void {
		frame = 0;
		if (!gl) return;
		dents.update(pointer, now);
		follow.x += (pointer.x - follow.x) * 0.16;
		follow.y += (pointer.y - follow.y) * 0.16;
		// Поки тиснуть або вм'ятина під курсором ще не випросталась, опуклості там немає.
		const target = pointer.over && !dents.pressing ? 1 - dents.cover(follow) : 0;
		follow.hover += (target - follow.hover) * 0.1;
		lightNow = still ? lightTarget : lightNow + (lightTarget - lightNow) * 0.16;
		const dragX = Math.max(-40, Math.min(40, pointer.x - follow.x));
		const dragY = Math.max(-40, Math.min(40, pointer.y - follow.y));

		gl.uniform2f(uniforms.res, window.innerWidth, window.innerHeight);
		gl.uniform1f(uniforms.dpr, dpr);
		gl.uniform2f(uniforms.mouse, follow.x, follow.y);
		gl.uniform2f(uniforms.drag, dragX, dragY);
		gl.uniform1f(uniforms.hover, follow.hover);
		gl.uniform4fv(uniforms.dents, dents.places);
		gl.uniform2fv(uniforms.pulls, dents.pulls);
		gl.uniform1f(uniforms.footer, footerHeight());
		gl.uniform1f(uniforms.light, lightNow);
		gl.drawArrays(gl.TRIANGLES, 0, 3);

		const moving =
			dents.active ||
			Math.abs(pointer.x - follow.x) > 0.3 ||
			Math.abs(pointer.y - follow.y) > 0.3 ||
			Math.abs(target - follow.hover) > 0.01 ||
			Math.abs(lightTarget - lightNow) > 0.004;
		if (moving) schedule();
	}

	function schedule(): void {
		if (!frame) frame = requestAnimationFrame(draw);
	}
	scheduleRef = schedule;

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
		dents.press(pointer, performance.now());
		schedule();
	}

	function release(event: PointerEvent): void {
		dents.release();
		// Палець не «висить» над тканиною, як миша.
		if (event.pointerType !== 'mouse') pointer.over = false;
		schedule();
	}

	function leave(): void {
		dents.release();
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

	return {
		setTheme(next: KnitTheme) {
			const nextTarget = next === 'light' ? 1 : 0;
			if (lightTarget === nextTarget) return;
			lightTarget = nextTarget;
			schedule();
		},
		destroy() {
			controller.abort();
			cancelAnimationFrame(frame);
			mapTextures.dispose();
		}
	};
}
