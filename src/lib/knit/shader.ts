import { DENTS } from './dents';
import { odesaMapGlsl } from './mapShader';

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
uniform float u_hover;
/* Вм'ятини: xy — місце, z — глибина, w — зерно складок. */
uniform vec4 u_dents[${DENTS}];
uniform vec2 u_pulls[${DENTS}];
uniform float u_footer;

const float CW = 17.0;
const float CH = 14.0;
/* Розмір опуклості під курсором. */
const float HOVER = 60.0;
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

${odesaMapGlsl}

/* Натиск пальцем: вм'ятина, петлі стягуються до неї, а навколо йдуть складки. */
void press(vec2 px, vec4 state, vec2 pull, inout vec2 offset, inout vec2 tilt,
	inout float weight, inout float dark, inout float crease) {
	if (distance(px, state.xy) > 360.0) return;
	float depth = state.z * (1.0 - smoothstep(280.0, 360.0, distance(px, state.xy)));
	vec2 seed = vec2(state.w, state.w * 2.7 + 1.3);
	vec2 d = px - state.xy;
	float dist = length(d);
	vec2 dir = d / max(dist, 1.0);
	vec2 around = vec2(-dir.y, dir.x);
	float near = dist * dist / (DENT * DENT);
	float bowl = exp(-near);

	/* Палець тягне за собою прихоплену тканину, а далі ковзає по ній. */
	float amount = clamp(length(pull) / MAX_PULL, 0.0, 1.0);
	vec2 along = pull / max(length(pull), 0.001);
	vec2 across = vec2(-along.y, along.x);
	float ahead = dot(d, along);
	float aside = dot(d, across);
	float grip = exp(-dist * dist / (GRIP * GRIP));

	/* Прямі промені від пальця: одні складки глибші, інші ледь помітні. */
	float angle = atan(d.y, d.x + 0.001) + 0.07 * sin(dist * 0.05 + seed.y);
	float phase = angle * 9.0 + seed.x + 1.3 * sin(angle * 2.0 + seed.y);
	float strength = 0.65 + 0.35 * sin(angle * 4.0 + seed.y);
	float reach = depth * smoothstep(8.0, 34.0, dist) * exp(-near * 0.3)
		* (1.0 - smoothstep(0.0, 0.5, amount));
	crease += pow(max(-sin(phase), 0.0), 6.0) * strength * reach;

	/* Позаду пальця — кілька вузьких складок натягу, що сходяться під ним. */
	float beta = atan(aside, 0.001 - ahead);
	vec3 rays = (vec3(beta) - vec3(-0.52, 0.04, 0.45) - 0.03 * seed.x) / 0.11;
	vec3 ray = exp(-rays * rays) * vec3(0.8, 1.0, 0.7);
	float tension = amount * depth * smoothstep(12.0, 46.0, dist) * exp(-dist / 140.0);
	crease += (ray.x + ray.y + ray.z) * tension;

	/* Попереду тканина трохи збирається в один валик. */
	float shift = ahead - 46.0;
	float bunch = exp(-shift * shift / 320.0 - aside * aside / 2700.0) * amount * depth;

	offset += d * 0.32 * depth * bowl + around * sin(phase) * strength * reach * 1.6
		- pull * grip * depth + along * bunch * 5.0;
	tilt += -dir * (dist / DENT) * bowl * 2.2 * depth
		+ around * cos(phase) * strength * reach * 0.75
		+ around * dot(rays, ray) * tension * 1.2
		+ along * shift * bunch * 0.085;
	weight += depth * exp(-near * 0.3);
	dark += depth * exp(-near * 2.6);
}

void main() {
	vec2 px = gl_FragCoord.xy / u_dpr;

	/* Курсор ледь піднімає тканину й тягне її за собою. */
	vec2 m = px - u_mouse;
	float away = length(m);
	float lift = exp(-away * away / (HOVER * HOVER)) * u_hover;

	vec2 dentOffset = vec2(0.0);
	vec2 dentTilt = vec2(0.0);
	float weight = 0.0;
	float dark = 0.0;
	float crease = 0.0;
	for (int i = 0; i < ${DENTS}; i++) {
		if (u_dents[i].z > 0.001) {
			press(px, u_dents[i], u_pulls[i], dentOffset, dentTilt, weight, dark, crease);
		}
	}
	/* Сліди в одному місці не складаються: інакше тканина вивертається. */
	dentOffset /= max(weight, 1.0);
	dentTilt /= max(weight, 1.0);

	vec2 q = px + dentOffset - m * 0.12 * lift
		- u_drag * exp(-away * away / (HOVER * HOVER * 1.17)) * 0.18;
	vec2 tilt = m / HOVER * lift * 0.6 + dentTilt;

	float zigzag = abs(fract(q.x / 38.0) * 2.0 - 1.0);
	float crest = u_footer + 4.0 + 11.0 * smoothstep(0.0, 1.0, zigzag);
	float above = q.y - crest;
	float below = q.y - (crest - CW * 0.78);
	vec3 color;

	if (abs(above) < CW * 0.5) {
		vec4 s = stitch(vec2(above + CW * 0.5, q.x));
		vec3 foamCol = mix(FOAM, vec3(0.340, 0.720, 0.865), u_light);
		color = shade(foamCol, vec4(s.x, s.z, s.y, s.w), tilt);
	} else if (abs(below) < CW * 0.55) {
		vec4 s = stitch(vec2(below + CW * 0.55, q.x + 7.0));
		vec3 navyCol = mix(NAVY, vec3(0.180, 0.425, 0.665), u_light);
		color = shade(navyCol, vec4(s.x, s.z, s.y, s.w), tilt);
	} else {
		if (above <= 0.0) {
			vec3 footerCol = mix(DEEP, vec3(0.335, 0.640, 0.805), u_light);
			color = shade(footerCol, stitch(q), tilt);
		} else {
			color = renderOdesaMap(q, tilt);
		}
		/* Тінь від шнурів на тканині. */
		color *= 1.0 - mix(0.35, 0.22, u_light) * exp(-abs(below + CW * 0.9) / 6.0);
	}

	/* Трохи темніше за вмістом і по краях у темній темі, або м'якіше у світлій. */
	vec2 c = (px - u_res * vec2(0.5, 0.52)) / (u_res * vec2(0.40, 0.34));
	color *= 1.0 - mix(0.16, 0.04, u_light) * exp(-dot(c, c));
	color *= 1.0 - mix(0.22, 0.09, u_light) * smoothstep(0.55, 1.05, length((px - u_res * 0.5) / u_res) * 1.5);
	color *= 1.0 + 0.08 * exp(-away * away / (HOVER * HOVER * 2.25)) * u_hover;
	/* Світло по формі вм'ятини: ближня до лампи стінка в тіні, дальня освітлена. */
	float lambert = dot(normalize(vec3(dentTilt, 1.0)), normalize(LIGHT)) / normalize(LIGHT).z;
	color *= clamp(1.0 + (lambert - 1.0) * 0.5, 0.6, 1.3) * (1.0 - 0.34 * min(dark, 1.0));
	color *= 1.0 - 0.3 * min(crease, 1.4);
	color *= 0.93 + 0.14 * hash(floor(q * 1.6));

	gl_FragColor = vec4(color, 1.0);
}
`;
