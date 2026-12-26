export interface OdesaTextures {
	/** R: суша (255) / будівлі (172) / море (0), G: парки, B: хвилі-ізобати моря */
	land: WebGLTexture;
	/** R: головні дороги-канати, G: другорядна сітка вулиць, B: берегова мотузка */
	rope: WebGLTexture;
	dispose: () => void;
}

function makePlaceholder(gl: WebGLRenderingContext, r: number, g: number, b: number): WebGLTexture {
	const tex = gl.createTexture();
	if (!tex) throw new Error('Failed to create WebGL texture');
	gl.bindTexture(gl.TEXTURE_2D, tex);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
	gl.texImage2D(
		gl.TEXTURE_2D,
		0,
		gl.RGBA,
		1,
		1,
		0,
		gl.RGBA,
		gl.UNSIGNED_BYTE,
		new Uint8Array([r, g, b, 255])
	);
	return tex;
}

function loadInto(
	gl: WebGLRenderingContext,
	tex: WebGLTexture,
	src: string,
	onReady: () => void,
	isAlive: () => boolean
): void {
	const img = new Image();
	img.decoding = 'async';
	img.onload = () => {
		if (!isAlive()) return;
		gl.bindTexture(gl.TEXTURE_2D, tex);
		gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
		gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
		gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
		onReady();
	};
	img.src = src;
}

/** Завантажує реальні OpenStreetMap-маски історичного центру Одеси у WebGL. */
export function createOdesaTextures(
	gl: WebGLRenderingContext,
	landSrc: string,
	roadsSrc: string,
	onReady: () => void
): OdesaTextures {
	let alive = true;
	const land = makePlaceholder(gl, 255, 0, 0);
	const rope = makePlaceholder(gl, 0, 0, 0);
	loadInto(gl, land, landSrc, onReady, () => alive);
	loadInto(gl, rope, roadsSrc, onReady, () => alive);
	return {
		land,
		rope,
		dispose() {
			alive = false;
			gl.deleteTexture(land);
			gl.deleteTexture(rope);
		}
	};
}
