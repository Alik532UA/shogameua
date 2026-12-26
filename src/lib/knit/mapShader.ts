/**
 * GLSL-фрагмент для трьох тематичних варіантів в'язаної OpenStreetMap-карти центру Одеси:
 *   mode 1 — морська карта на трикотажі (усереднений мікс сайту й меню гри)
 *   mode 2 — рельєфна синя в'язка з білими/блакитними канатами (максимальна читабельність)
 *   mode 3 — нічний бурштиновий гобелен, прошитий золотим шнуром
 */
export const odesaMapGlsl = `
uniform sampler2D u_landMap;
uniform sampler2D u_ropeMap;
uniform float u_mode;

const float MAP_ASPECT = 1.777778;

/* Режим cover: реальна OSM-карта центру Одеси повністю заповнює екран 16:9 без порожніх смуг. */
vec2 mapUv(vec2 p) {
	float screenAspect = u_res.x / max(u_res.y, 1.0);
	vec2 centered = p / max(u_res, vec2(1.0)) - vec2(0.5, 0.5);
	if (screenAspect > MAP_ASPECT) {
		centered.y *= MAP_ASPECT / screenAspect;
	} else {
		centered.x *= screenAspect / MAP_ASPECT;
	}
	return centered + vec2(0.50, 0.50);
}

vec3 sampleLand(vec2 uv) {
	vec3 raw = texture2D(u_landMap, clamp(uv, 0.001, 0.999)).rgb;
	if (uv.x < 0.0) raw = vec3(1.0, 0.0, 0.0);
	if (uv.x > 1.0) raw = vec3(0.0, 0.0, 0.0);
	return raw;
}

vec3 sampleRope(vec2 uv) {
	if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return vec3(0.0);
	return texture2D(u_ropeMap, uv).rgb;
}

/* Об'ємна кручена мотузка з напрямленим світлом і діагональною скруткою пряжі. */
vec3 applyRope(vec3 base, float mask, vec2 grad, vec3 ropeColor, vec2 q, vec2 tilt, float twistScale, float shadowAmt) {
	float body = smoothstep(0.16, 0.58, mask);
	float ridge = sqrt(max(1.0 - pow(clamp(1.0 - mask * 1.15, -1.0, 1.0), 2.0), 0.0));
	vec2 normalXY = -grad * 10.0 + tilt;
	vec3 normal = normalize(vec3(normalXY, max(ridge, 0.28)));
	vec3 light = normalize(LIGHT);
	float diff = max(dot(normal, light), 0.0);
	float twist = 0.88 + 0.16 * sin((q.x + q.y) * twistScale + mask * 5.0);
	vec3 lit = ropeColor * (0.48 + 0.72 * diff) * twist;
	lit += vec3(0.08) * pow(diff, 9.0);
	float halo = smoothstep(0.05, 0.28, mask) * (1.0 - body);
	return mix(base * (1.0 - shadowAmt * halo), lit, body);
}

/* Пунктирна вишивка (для дрібної сітки вулиць у варіанті 3). */
float stitchDash(vec2 q) {
	float wave = sin(q.x * 0.44 + q.y * 0.34) * sin(q.x * 0.31 - q.y * 0.46);
	return smoothstep(-0.18, 0.38, wave);
}

vec3 renderOdesaMap(vec2 q, vec2 tilt) {
	vec2 uv = mapUv(q);
	vec2 eps = vec2(0.0012, 0.0021);

	vec3 land = sampleLand(uv);
	vec3 rope = sampleRope(uv);
	vec3 ropeX = sampleRope(uv + vec2(eps.x, 0.0)) - sampleRope(uv - vec2(eps.x, 0.0));
	vec3 ropeY = sampleRope(uv + vec2(0.0, eps.y)) - sampleRope(uv - vec2(0.0, eps.y));

	float isLand = smoothstep(0.22, 0.45, land.r);
	float isPark = smoothstep(0.35, 0.65, land.g) * isLand;
	// Реальні будівлі з OpenStreetMap (R≈172/255 = 0.675), вулиці R=1.0
	float isBuilding = smoothstep(0.90, 0.72, land.r) * isLand * (1.0 - isPark);
	float contour = land.b * (1.0 - isLand);

	// ── Варіант 1: Морська карта на трикотажі (золота середина) ──
	if (u_mode < 1.5) {
		vec3 seaCol = mix(vec3(0.115, 0.345, 0.605), vec3(0.195, 0.485, 0.745), contour * 1.15);
		vec3 landCol = mix(vec3(0.132, 0.232, 0.388), vec3(0.088, 0.162, 0.285), isBuilding);
		vec3 parkCol = vec3(0.125, 0.315, 0.295);
		vec3 cloth = mix(seaCol, mix(landCol, parkCol, isPark), isLand);

		vec4 st = stitch(isLand > 0.5 ? q * vec2(1.06, 1.06) : q);
		vec3 col = shade(cloth, st, tilt);

		float sec = rope.g * isLand;
		col = applyRope(col, sec * 0.80, vec2(ropeX.g, ropeY.g), vec3(0.390, 0.535, 0.700), q, tilt, 0.76, 0.22);
		col = applyRope(col, rope.r * isLand, vec2(ropeX.r, ropeY.r), vec3(0.790, 0.825, 0.845), q, tilt, 0.60, 0.32);
		col = applyRope(col, rope.b, vec2(ropeX.b, ropeY.b), vec3(0.460, 0.815, 0.915), q, tilt, 0.50, 0.38);
		return col;
	}

	// ── Варіант 2: В'язана карта з канатів (цілісний синій, краща читабельність) ──
	if (u_mode < 2.5) {
		vec3 seaCol = mix(vec3(0.145, 0.395, 0.690), vec3(0.225, 0.515, 0.790), contour * 0.95);
		vec3 landCol = mix(vec3(0.126, 0.312, 0.585), vec3(0.092, 0.238, 0.468), isBuilding);
		vec3 parkCol = vec3(0.118, 0.352, 0.535);
		vec3 cloth = mix(seaCol, mix(landCol, parkCol, isPark), isLand);

		vec2 embossTilt = tilt + vec2(ropeX.g, ropeY.g) * 1.15 * isLand;
		vec4 st = stitch(isLand > 0.5 ? q + vec2(4.0, 2.0) : q);
		vec3 col = shade(cloth, st, embossTilt);
		col *= 1.0 - 0.14 * rope.g * isLand;

		col = applyRope(col, rope.r * isLand * 0.92, vec2(ropeX.r, ropeY.r), vec3(0.480, 0.720, 0.895), q, tilt, 0.66, 0.22);
		col = applyRope(col, rope.b, vec2(ropeX.b, ropeY.b), vec3(0.760, 0.865, 0.910), q, tilt, 0.48, 0.34);
		return col;
	}

	// ── Варіант 3: Нічний бурштиновий гобелен із золотим шнуром ──
	vec3 seaCol = mix(vec3(0.068, 0.215, 0.405), vec3(0.125, 0.340, 0.575), contour * 1.15);
	vec3 landCol = mix(vec3(0.084, 0.142, 0.252), vec3(0.052, 0.095, 0.175), isBuilding);
	vec3 parkCol = vec3(0.088, 0.225, 0.188);
	vec3 cloth = mix(seaCol, mix(landCol, parkCol, isPark), isLand);

	vec4 st = stitch(q * vec2(1.04, 1.04));
	vec3 col = shade(cloth, st, tilt);

	float dashed = rope.g * isLand * (0.44 + 0.56 * stitchDash(q));
	col = applyRope(col, dashed * 0.76, vec2(ropeX.g, ropeY.g), vec3(0.355, 0.468, 0.625), q, tilt, 0.82, 0.20);
	col = applyRope(col, rope.r * isLand, vec2(ropeX.r, ropeY.r), vec3(0.865, 0.665, 0.265), q, tilt, 0.56, 0.40);
	col = applyRope(col, rope.b, vec2(ropeX.b, ropeY.b), vec3(0.680, 0.855, 0.910), q, tilt, 0.48, 0.44);
	return col;
}
`;
