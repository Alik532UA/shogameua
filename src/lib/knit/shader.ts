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
uniform vec2 u_dent;
uniform float u_depth;
uniform vec2 u_seed;
uniform vec2 u_pull;
uniform float u_footer;

const float CW = 17.0;
const float CH = 14.0;
const float DENT = 58.0;
const float GRIP = 110.0;
const float MAX_PULL = 60.0;
const vec3 LIGHT = vec3(-0.42, 0.66, 0.62);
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
	vec3 light = normalize(LIGHT);
	vec3 normal = normalize(vec3(s.yz * 0.9 + tilt, s.x + 0.35));
	float diffuse = max(dot(normal, light), 0.0);
	vec3 lit = base * (0.46 + 0.74 * diffuse) * (0.94 + 0.08 * s.w);
	lit += vec3(0.06) * pow(diffuse, 8.0);
	return mix(base * 0.34, lit, smoothstep(0.0, 0.4, s.x));
}

void main() {
	vec2 px = gl_FragCoord.xy / u_dpr;

	/* Натиск пальцем: вм'ятина, петлі стягуються до неї, а навколо йдуть складки. */
	vec2 d = px - u_dent;
	float dist = length(d);
	vec2 dir = d / max(dist, 1.0);
	vec2 around = vec2(-dir.y, dir.x);
	float near = dist * dist / (DENT * DENT);
	float bowl = exp(-near);

	/* Прямі промені від пальця: одні складки глибші, інші ледь помітні. */
	float angle = atan(d.y, d.x + 0.001) + 0.07 * sin(dist * 0.05 + u_seed.y);
	float phase = angle * 9.0 + u_seed.x + 1.3 * sin(angle * 2.0 + u_seed.y);
	float strength = 0.65 + 0.35 * sin(angle * 4.0 + u_seed.y);
	float fold = sin(phase) * strength;
	float reach = u_depth * smoothstep(8.0, 34.0, dist) * exp(-near * 0.3);
	float crease = pow(max(-sin(phase), 0.0), 6.0) * strength * reach;

	/* Проведення: палець тягне за собою прихоплену тканину, а далі ковзає по ній. */
	float amount = clamp(length(u_pull) / MAX_PULL, 0.0, 1.0);
	vec2 along = u_pull / max(length(u_pull), 0.001);
	vec2 across = vec2(-along.y, along.x);
	float ahead = dot(d, along);
	float aside = dot(d, across);
	float grip = exp(-dist * dist / (GRIP * GRIP));
	float still = 1.0 - smoothstep(0.0, 0.5, amount);
	reach *= still;
	crease *= still;

	/* Позаду пальця — кілька вузьких складок натягу, що сходяться під ним. */
	float beta = atan(aside, 0.001 - ahead);
	vec3 offset = (vec3(beta) - vec3(-0.52, 0.04, 0.45) - 0.03 * u_seed.x) / 0.11;
	vec3 ray = exp(-offset * offset) * vec3(0.8, 1.0, 0.7);
	float tension = amount * u_depth * smoothstep(12.0, 46.0, dist) * exp(-dist / 140.0);
	crease += (ray.x + ray.y + ray.z) * tension;

	/* Попереду тканина трохи збирається в один валик. */
	float shift = ahead - 46.0;
	float bunch = exp(-shift * shift / 320.0 - aside * aside / 2700.0) * amount * u_depth;

	vec2 q = px + d * 0.32 * u_depth * bowl + around * fold * reach * 1.6
		- u_pull * grip + along * bunch * 5.0;
	vec2 tilt = -dir * (dist / DENT) * bowl * 2.2 * u_depth
		+ around * cos(phase) * strength * reach * 0.75
		+ around * dot(offset, ray) * tension * 1.2
		+ along * shift * bunch * 0.085;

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
	/* Світло по формі вм'ятини: ближня до лампи стінка в тіні, дальня освітлена. */
	float lambert = dot(normalize(vec3(tilt, 1.0)), normalize(LIGHT)) / normalize(LIGHT).z;
	color *= clamp(1.0 + (lambert - 1.0) * 0.5, 0.6, 1.3);
	color *= 1.0 - 0.34 * u_depth * exp(-near * 2.6);
	color *= 1.0 - 0.3 * crease;
	color *= 0.93 + 0.14 * hash(floor(q * 1.6));

	gl_FragColor = vec4(color, 1.0);
}
`;
