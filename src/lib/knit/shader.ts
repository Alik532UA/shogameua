export const vertexShader = `
attribute vec2 a_position;
void main() {
	gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

/**
 * Лицьова гладь, намальована попіксельно: кожна петля — дві нахилені «нитки» з власним
 * об'ємом. Знизу хвиляста облямівка з двох шнурів і темніша тканина під соцмережі.
 * Усі розміри в CSS-пікселях, початок координат — лівий нижній кут.
 */
export const fragmentShader = `
precision highp float;

uniform vec2 u_res;
uniform float u_dpr;
uniform vec2 u_mouse;
uniform vec2 u_drag;
uniform float u_press;
uniform vec3 u_ripple;
uniform float u_footer;

const float CW = 17.0;
const float CH = 14.0;
const vec3 SEA = vec3(0.150, 0.405, 0.700);
const vec3 FOAM = vec3(0.400, 0.760, 0.890);
const vec3 NAVY = vec3(0.095, 0.230, 0.470);
const vec3 DEEP = vec3(0.085, 0.240, 0.480);

float hash(vec2 p) {
	return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

/* x — висота, yz — нахил поверхні, w — скрутка пряжі */
vec4 strand(vec2 p, vec2 center, float angle, vec2 radius) {
	vec2 d = p - center;
	float c = cos(angle);
	float s = sin(angle);
	vec2 local = vec2(c * d.x - s * d.y, s * d.x + c * d.y);
	vec2 u = local / radius;
	float r2 = dot(u, u);
	if (r2 >= 1.0) return vec4(0.0);
	vec2 n = vec2(c * u.x + s * u.y, -s * u.x + c * u.y);
	return vec4(sqrt(1.0 - r2), n.x, n.y, sin(local.y * 1.15 + local.x * 1.9));
}

vec4 stitch(vec2 p) {
	float x = mod(p.x, CW);
	float row = floor(p.y / CH);
	vec4 best = vec4(0.0);
	for (int i = -1; i <= 1; i++) {
		vec2 q = vec2(x, p.y - (row + float(i)) * CH);
		vec4 left = strand(q, vec2(CW * 0.29, CH * 0.5), -0.48, vec2(CW * 0.27, CH * 0.84));
		vec4 right = strand(q, vec2(CW * 0.71, CH * 0.5), 0.48, vec2(CW * 0.27, CH * 0.84));
		if (left.x > best.x) best = left;
		if (right.x > best.x) best = right;
	}
	return best;
}

vec3 shade(vec3 base, vec4 s, vec2 tilt) {
	vec3 light = normalize(vec3(-0.42, 0.66, 0.62));
	vec3 normal = normalize(vec3(s.yz * 0.9 + tilt, s.x + 0.35));
	float diffuse = max(dot(normal, light), 0.0);
	vec3 lit = base * (0.46 + 0.74 * diffuse) * (0.94 + 0.08 * s.w);
	lit += vec3(0.06) * pow(diffuse, 8.0);
	return mix(base * 0.34, lit, smoothstep(0.0, 0.4, s.x));
}

void main() {
	vec2 px = gl_FragCoord.xy / u_dpr;

	/* Курсор піднімає тканину й тягне її за собою. */
	vec2 d = px - u_mouse;
	float dist = length(d);
	float g = exp(-dist * dist / 14400.0) * u_press;
	vec2 q = px - d * 0.36 * g - u_drag * exp(-dist * dist / 16900.0) * 0.55;
	vec2 tilt = d / 120.0 * g * 1.8;

	/* Клік пускає по тканині хвилю. */
	if (u_ripple.z >= 0.0) {
		vec2 r = px - u_ripple.xy;
		float front = length(r) - u_ripple.z * 520.0;
		float wave = sin(front * 0.07) * exp(-abs(front) / 55.0) * exp(-u_ripple.z * 2.4);
		vec2 dir = r / max(length(r), 1.0);
		q -= dir * wave * 7.0;
		tilt += dir * wave * 0.7;
	}

	float zigzag = abs(fract(q.x / 38.0) * 2.0 - 1.0);
	float crest = u_footer + 4.0 + 11.0 * smoothstep(0.0, 1.0, zigzag);
	float above = q.y - crest;
	float below = q.y - (crest - CW * 0.78);
	vec3 color;

	if (abs(above) < CW * 0.5) {
		vec4 s = stitch(vec2(above + CW * 0.5, q.x));
		color = shade(FOAM, vec4(s.x, s.z, s.y, s.w), tilt);
	} else if (abs(below) < CW * 0.55) {
		vec4 s = stitch(vec2(below + CW * 0.55, q.x + 7.0));
		color = shade(NAVY, vec4(s.x, s.z, s.y, s.w), tilt);
	} else {
		color = shade(above > 0.0 ? SEA : DEEP, stitch(q), tilt);
		/* Тінь від шнурів на тканині. */
		color *= 1.0 - 0.35 * exp(-abs(below + CW * 0.9) / 6.0);
	}

	/* Трохи темніше за вмістом і по краях, щоб текст читався. */
	vec2 c = (px - u_res * vec2(0.5, 0.52)) / (u_res * vec2(0.40, 0.34));
	color *= 1.0 - 0.16 * exp(-dot(c, c));
	color *= 1.0 - 0.22 * smoothstep(0.55, 1.05, length((px - u_res * 0.5) / u_res) * 1.5);
	color *= 1.0 + 0.24 * exp(-dist * dist / 32400.0) * u_press;
	color *= 0.93 + 0.14 * hash(floor(q * 1.6));

	gl_FragColor = vec4(color, 1.0);
}
`;
