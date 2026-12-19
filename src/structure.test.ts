import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'svelte/compiler';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

const walk = (dir: string, out: string[] = []): string[] => {
	if (!existsSync(dir)) return out;
	for (const name of readdirSync(dir)) {
		const p = join(dir, name);
		if (statSync(p).isDirectory()) walk(p, out);
		else out.push(p.split('\\').join('/'));
	}
	return out;
};

const read = (f: string) => readFileSync(f, 'utf8');
const src = walk('src');
const isCheck = (f: string) => /\.(test|spec)\.[jt]s$/.test(f);
const modules = src.filter(
	(f) => /\.(ts|js|svelte)$/.test(f) && !isCheck(f) && !f.endsWith('.d.ts')
);
const known = new Set(src);

/** Точки входу — те, що виконує сам SvelteKit (включно з `src/params.ts` у SvelteKit 3). */
const ENTRY_POINTS = [
	/^src\/routes\/(?:.*\/)?\+(?:page|layout|server|error)(?:@[^/]*)?(?:\.server)?\.(?:svelte|[jt]s)$/,
	/^src\/params\.[jt]s$/,
	/^src\/params\/[^/]+\.[jt]s$/,
	/^src\/hooks(\.server|\.client)?\.[jt]s$/,
	/^src\/service-worker(\/index)?\.[jt]s$/,
	/^src\/instrumentation\.server\.[jt]s$/
];
/** Модулі, до яких немає ребра в графі (імпорт за змінною), — з причиною. */
const KNOWN_UNREACHABLE: Record<string, string> = {};
/** Дані, а не код: словники й реєстри не діляться за розміром. */
const DATA_FILES = /^src\/lib\/(?:i18n\/(?:locales\/|translations\.ts$)|data\/)/;
const LIMITS: Array<[RegExp, number]> = [
	[/\/routes\/(.*\/)?\+page\.svelte$/, 400],
	[/\.svelte$/, 300],
	[/\.svelte\.[jt]s$/, 300],
	[/\.[jt]s$/, 250]
];
/** Файли понад орієнтир і їхня стеля — ПОТОЧНЕ значення SLOC. */
const OVERSIZED: Record<string, number> = {};
/** Службові файли кореня static/. */
const STATIC_ROOT =
	/^static\/(favicon\.[a-z]+|robots\.txt|sitemap\.xml|llms\.txt|manifest\.(json|webmanifest)|\.nojekyll|CNAME|app-version\.json|apple-touch-icon[\w.-]*\.png|icon-[\w.-]+\.png)$/;
/** Сироти static/, які поки лишаються, — перелік лише скорочується. */
const STATIC_ORPHANS: string[] = [];
/** Сам гейт: його перелік STATIC_ORPHANS — не посилання. */
const SELF = relative('.', fileURLToPath(import.meta.url))
	.split('\\')
	.join('/');

type Script = { code: string; line: number };

function scriptsOf(file: string): Script[] {
	const text = read(file);
	if (!file.endsWith('.svelte')) return [{ code: text, line: 0 }];
	const ast = parse(text, { modern: true });
	return [ast.instance, ast.module].flatMap((s) => {
		if (!s) return [];
		const { start, end } = (s as unknown as { content: { start: number; end: number } }).content;
		return [{ code: text.slice(start, end), line: text.slice(0, start).split('\n').length - 1 }];
	});
}

const sourceOf = (s: Script, name: string) =>
	ts.createSourceFile(name, s.code, ts.ScriptTarget.Latest, true);

function nodesOf(root: ts.Node): ts.Node[] {
	const out: ts.Node[] = [];
	const visit = (n: ts.Node) => {
		out.push(n);
		n.forEachChild(visit);
	};
	visit(root);
	return out;
}

function globToRegex(glob: string): RegExp {
	let re = '';
	for (let i = 0; i < glob.length; i++) {
		const c = glob.charAt(i);
		if (glob.startsWith('**/', i)) {
			re += '(.*/)?';
			i += 2;
		} else if (c === '*') re += '[^/]*';
		else if (c === '?') re += '[^/]';
		else if (c === '{') {
			const end = glob.indexOf('}', i);
			re += `(${glob
				.slice(i + 1, end)
				.split(',')
				.join('|')})`;
			i = end;
		} else re += /[.+^$()|[\]\\]/.test(c) ? `\\${c}` : c;
	}
	return new RegExp(`^${re}$`);
}

function edgesOf(file: string): string[] {
	const out: string[] = [];
	const resolveSpec = (spec: string) => {
		const base =
			spec === '#lib'
				? 'src/lib/index'
				: spec.startsWith('#lib/')
					? 'src/lib/' + spec.slice(5)
					: spec.startsWith('.')
						? join(dirname(file), spec).split('\\').join('/')
						: null;
		if (!base) return;
		const tries = [
			base,
			base.replace(/\.js$/, '.ts'),
			...['.ts', '.js', '.svelte', '/index.ts', '/index.js'].map((e) => base + e)
		];
		const hit = tries.find((t) => known.has(t));
		if (hit) out.push(hit);
	};
	for (const s of scriptsOf(file))
		for (const n of nodesOf(sourceOf(s, file))) {
			if (
				(ts.isImportDeclaration(n) || ts.isExportDeclaration(n)) &&
				n.moduleSpecifier &&
				ts.isStringLiteral(n.moduleSpecifier)
			)
				resolveSpec(n.moduleSpecifier.text);
			if (!ts.isCallExpression(n) || !n.arguments[0]) continue;
			const arg = n.arguments[0];
			if (n.expression.kind === ts.SyntaxKind.ImportKeyword && ts.isStringLiteralLike(arg))
				resolveSpec(arg.text);
			if (n.expression.getText() === 'import.meta.glob') {
				const patterns = (ts.isArrayLiteralExpression(arg) ? [...arg.elements] : [arg])
					.filter(ts.isStringLiteralLike)
					.map((p) => p.text);
				const fromRoot = (p: string) =>
					p.startsWith('/')
						? p.slice(1)
						: p.startsWith('#lib/')
							? `src/lib/${p.slice(5)}`
							: join(dirname(file), p).split('\\').join('/');
				const include = patterns
					.filter((p) => !p.startsWith('!'))
					.map((p) => globToRegex(fromRoot(p)));
				const exclude = patterns
					.filter((p) => p.startsWith('!'))
					.map((p) => globToRegex(fromRoot(p.slice(1))));
				out.push(
					...src.filter(
						(f) => include.some((re) => re.test(f)) && !exclude.some((re) => re.test(f))
					)
				);
			}
		}
	return out;
}

function withoutComments(file: string, text: string): string {
	const cut: Array<[number, number]> = [];
	const script = (from: number, to: number) => {
		const code = text.slice(from, to);
		const sf = ts.createSourceFile('part.ts', code, ts.ScriptTarget.Latest, true);
		const visit = (n: ts.Node) => {
			for (const r of [
				...(ts.getLeadingCommentRanges(code, n.getFullStart()) ?? []),
				...(ts.getTrailingCommentRanges(code, n.getEnd()) ?? [])
			])
				cut.push([from + r.pos, from + r.end]);
			n.getChildren(sf).forEach(visit);
		};
		visit(sf);
	};
	const css = (from: number, to: number) => {
		let quote = '';
		for (let i = from; i < to; i++) {
			const c = text.charAt(i);
			if (quote) {
				if (c === '\\') i++;
				else if (c === quote) quote = '';
			} else if (c === '"' || c === "'") quote = c;
			else if (text.startsWith('/*', i)) {
				const end = text.indexOf('*/', i + 2);
				const stop = end < 0 || end + 2 > to ? to : end + 2;
				cut.push([i, stop]);
				i = stop - 1;
			}
		}
	};
	if (/\.[cm]?[jt]s$/.test(file)) script(0, text.length);
	else if (file.endsWith('.css')) css(0, text.length);
	else if (/\.(?:html|md)$/.test(file))
		for (const m of text.matchAll(/<!--[\s\S]*?-->/g)) cut.push([m.index, m.index + m[0].length]);
	else if (file.endsWith('.svelte')) {
		type Span = { start: number; end: number };
		const ast = parse(text, { modern: true }) as unknown as {
			instance: { content: Span } | null;
			module: { content: Span } | null;
			css: { content: Span } | null;
			fragment: unknown;
		};
		for (const s of [ast.instance, ast.module]) if (s) script(s.content.start, s.content.end);
		if (ast.css) css(ast.css.content.start, ast.css.content.end);
		const visit = (node: unknown): void => {
			if (Array.isArray(node)) node.forEach(visit);
			else if (node && typeof node === 'object') {
				const n = node as { type?: unknown; start?: unknown; end?: unknown };
				if (n.type === 'Comment' && typeof n.start === 'number' && typeof n.end === 'number')
					cut.push([n.start, n.end]);
				for (const [key, value] of Object.entries(node)) if (key !== 'parent') visit(value);
			}
		};
		visit(ast.fragment);
	}
	let out = '';
	let at = 0;
	for (const [a, b] of cut.sort((x, y) => x[0] - y[0])) {
		if (b <= at) continue;
		const from = Math.max(a, at);
		out += text.slice(at, from) + text.slice(from, b).replace(/[^\n]/g, ' ');
		at = b;
	}
	return out + text.slice(at);
}

function sloc(file: string): number {
	const text = read(file);
	const lines = new Set<number>();
	for (const s of scriptsOf(file)) {
		const sf = sourceOf(s, file);
		const mark = (n: ts.Node) => {
			if (ts.isJSDoc(n)) return;
			const kids = n.getChildren(sf);
			if (kids.length === 0 && n.kind !== ts.SyntaxKind.EndOfFileToken) {
				const from = sf.getLineAndCharacterOfPosition(n.getStart(sf)).line;
				const to = sf.getLineAndCharacterOfPosition(n.getEnd()).line;
				for (let l = from; l <= to; l++) lines.add(s.line + l);
			}
			kids.forEach(mark);
		};
		mark(sf);
	}
	if (file.endsWith('.svelte')) {
		const blank = (m: string) => m.replace(/[^\n]/g, ' ');
		const markup = text
			.replace(
				/(<script\b[^>]*>)([\s\S]*?)(<\/script>)/g,
				(_, a: string, body: string, b: string) => a + blank(body) + b
			)
			.replace(/<!--[\s\S]*?-->/g, blank)
			.replace(
				/(<style\b[^>]*>)([\s\S]*?)(<\/style>)/g,
				(_, a: string, body: string, b: string) => a + body.replace(/\/\*[\s\S]*?\*\//g, blank) + b
			);
		markup.split('\n').forEach((l, i) => l.trim() && lines.add(i));
	}
	return lines.size;
}

describe('структура проєкту', () => {
	it('перевірка жива: модулі й точки входу знайдено', () => {
		expect(modules.length).toBeGreaterThan(0);
		expect(modules.filter((f) => ENTRY_POINTS.some((re) => re.test(f))).length).toBeGreaterThan(0);
	});

	it('руни лише у .svelte / .svelte.ts / .svelte.js', () => {
		const RUNE = /^\$(state|derived|effect|props|bindable|inspect|host)(\.\w+)?$/;
		const bad = src
			.filter(
				(f) =>
					/\.[jt]s$/.test(f) &&
					!/\.svelte\.[jt]s$/.test(f) &&
					!/\.svelte\.(test|spec)\.[jt]s$/.test(f) &&
					!f.endsWith('.d.ts')
			)
			.filter((f) =>
				nodesOf(sourceOf({ code: read(f), line: 0 }, f)).some(
					(n) => ts.isCallExpression(n) && RUNE.test(n.expression.getText())
				)
			);
		expect(bad, `руни у звичайному модулі:\n${bad.join('\n')}`).toEqual([]);
	});

	it('модуль на рунах — camelCase.svelte.ts і не в utils/', () => {
		const bad = src.filter(
			(f) =>
				/\.svelte\.(?:(?:test|spec)\.)?[jt]s$/.test(f) &&
				(/^[A-Z]/.test(f.slice(f.lastIndexOf('/') + 1)) || f.startsWith('src/lib/utils/'))
		);
		expect(bad, `ім'я з великої літери або в utils/:\n${bad.join('\n')}`).toEqual([]);
	});

	it('псевдонім імпорту компонента збігається з іменем файлу', () => {
		const bad: string[] = [];
		for (const f of modules)
			for (const s of scriptsOf(f))
				for (const n of nodesOf(sourceOf(s, f))) {
					if (
						!ts.isImportDeclaration(n) ||
						!ts.isStringLiteral(n.moduleSpecifier) ||
						!n.importClause?.name
					)
						continue;
					const m = n.moduleSpecifier.text.match(/([^/]+)\.svelte$/);
					if (m && n.importClause.name.text !== m[1])
						bad.push(`${f}: ${n.importClause.name.text} ← ${m[1]}.svelte`);
				}
		expect(bad, bad.join('\n')).toEqual([]);
	});

	it('кожен модуль досяжний графом імпортів від точок входу', () => {
		const reached = new Set<string>();
		const stack = modules.filter((f) => ENTRY_POINTS.some((re) => re.test(f)));
		while (stack.length) {
			const f = stack.pop() as string;
			if (reached.has(f)) continue;
			reached.add(f);
			stack.push(...edgesOf(f));
		}
		const orphans = modules.filter((f) => !reached.has(f) && !(f in KNOWN_UNREACHABLE));
		const stale = Object.keys(KNOWN_UNREACHABLE).filter((f) => reached.has(f) || !known.has(f));
		expect(orphans, `недосяжні модулі:\n${orphans.join('\n')}`).toEqual([]);
		expect(stale, `застарілі записи KNOWN_UNREACHABLE:\n${stale.join('\n')}`).toEqual([]);
	});

	it('розмір: поза переліком — не більше орієнтира; у переліку — рівно стеля', () => {
		const bad: string[] = [];
		for (const f of modules.filter((x) => !DATA_FILES.test(x))) {
			const limit = LIMITS.find(([re]) => re.test(f))?.[1] ?? Infinity;
			const n = sloc(f);
			const ceiling = OVERSIZED[f];
			if (ceiling === undefined) {
				if (n > limit) bad.push(`${f}: ${n} SLOC понад орієнтир ${limit} — розділити`);
			} else if (n <= limit)
				bad.push(`${f}: ${n} SLOC уже в орієнтирі ${limit} — вилучити з OVERSIZED`);
			else if (n > ceiling) bad.push(`${f}: ${n} SLOC понад власну стелю ${ceiling} — борг зріс`);
			else if (n < ceiling)
				bad.push(`${f}: ${n} SLOC нижче стелі ${ceiling} — опустити стелю тим самим комітом`);
		}
		for (const f of Object.keys(OVERSIZED))
			if (!known.has(f)) bad.push(`${f}: у OVERSIZED, а файлу немає`);
		expect(bad, bad.join('\n')).toEqual([]);
	});

	it('опційний сегмент маршруту [[x]] має матчер', () => {
		const segments = new Set(
			src.filter((f) => f.startsWith('src/routes/')).flatMap((f) => f.split('/').slice(2, -1))
		);
		const bare = [...segments].filter((s) => /^\[\[[^\]=]+\]\]$/.test(s));
		expect(bare, 'опційний сегмент без =матчера поглинає будь-який маршрут першого рівня').toEqual(
			[]
		);
	});

	it('static/: у корені лише службове, сироти — рівно записані', () => {
		const assets = walk('static');
		const refs = [
			...walk('scripts'),
			...walk('tests'),
			...src.filter((f) => f !== SELF),
			...assets.filter((f) => /^static\/(llms\.txt|manifest)/.test(f))
		]
			.filter((f) => /\.(ts|js|mjs|svelte|html|css|json|webmanifest|txt|md)$/.test(f))
			.map((f) => withoutComments(f, read(f)))
			.join('\n');
		const stray = assets.filter(
			(f) => !f.slice('static/'.length).includes('/') && !STATIC_ROOT.test(f)
		);
		const isReferenced = (assetFile: string) => {
			const withSlash = assetFile.slice('static'.length);
			const withoutSlash = assetFile.slice('static/'.length);
			return (
				refs.includes(withSlash) ||
				refs.includes(`'${withoutSlash}'`) ||
				refs.includes(`"${withoutSlash}"`)
			);
		};
		const orphans = assets.filter((f) => !STATIC_ROOT.test(f) && !isReferenced(f));
		expect(stray, `у корені static/ не службове:\n${stray.join('\n')}`).toEqual([]);
		expect(orphans.sort(), 'сироти static/ розійшлися з STATIC_ORPHANS').toEqual(
			[...STATIC_ORPHANS].sort()
		);
	});
});
