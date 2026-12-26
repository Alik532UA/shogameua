/**
 * GLSL-фрагмент для в'язаної OpenStreetMap-карти центру Одеси («Карта-трикотаж»)
 * у темній (u_light = 0.0) і світлій денній (u_light = 1.0) темах.
 */
export const odesaMapGlsl = `
uniform sampler2D u_landMap;
uniform sampler2D u_ropeMap;
uniform float u_light;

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

	// Палітра темної та світлої денної «Карти-трикотажу»
	vec3 seaDeep = mix(vec3(0.115, 0.345, 0.605), vec3(0.450, 0.745, 0.865), u_light);
	vec3 seaShallow = mix(vec3(0.195, 0.485, 0.745), vec3(0.655, 0.865, 0.935), u_light);
	vec3 landBase = mix(vec3(0.132, 0.232, 0.388), vec3(0.895, 0.865, 0.790), u_light);
	vec3 landBld = mix(vec3(0.088, 0.162, 0.285), vec3(0.795, 0.750, 0.655), u_light);
	vec3 parkCol = mix(vec3(0.125, 0.315, 0.295), vec3(0.615, 0.795, 0.645), u_light);

	vec3 seaCol = mix(seaDeep, seaShallow, contour * 1.15);
	vec3 landCol = mix(landBase, landBld, isBuilding);
	vec3 cloth = mix(seaCol, mix(landCol, parkCol, isPark), isLand);

	vec4 st = stitch(isLand > 0.5 ? q * vec2(1.06, 1.06) : q);
	vec3 col = shade(cloth, st, tilt);

	vec3 secRope = mix(vec3(0.390, 0.535, 0.700), vec3(0.640, 0.595, 0.505), u_light);
	vec3 mainRope = mix(vec3(0.790, 0.825, 0.845), vec3(0.955, 0.935, 0.885), u_light);
	vec3 coastRope = mix(vec3(0.460, 0.815, 0.915), vec3(0.240, 0.615, 0.790), u_light);
	float shScale = mix(1.0, 0.65, u_light);

	col = applyRope(col, rope.g * isLand * 0.80, vec2(ropeX.g, ropeY.g), secRope, q, tilt, 0.76, 0.22 * shScale);
	col = applyRope(col, rope.r * isLand, vec2(ropeX.r, ropeY.r), mainRope, q, tilt, 0.60, 0.32 * shScale);
	col = applyRope(col, rope.b, vec2(ropeX.b, ropeY.b), coastRope, q, tilt, 0.50, 0.38 * shScale);
	return col;
}
`;
