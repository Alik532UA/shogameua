import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

const rawBase = process.env.BASE_PATH ?? '';

if (rawBase !== '' && !/^\/[^/](?:.*[^/])?$/.test(rawBase)) {
	throw new Error(
		`BASE_PATH must be empty or start-but-not-end with "/", got ${JSON.stringify(rawBase)}. ` +
			'On Git Bash for Windows, MSYS rewrites /foo into a filesystem path: use PowerShell.'
	);
}

const base = rawBase as '' | `/${string}`;

export default defineConfig({
	plugins: [
		sveltekit({
			compilerOptions: {
				// Руни для коду проєкту; бібліотеки з node_modules лишаються у власному режимі.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			adapter: adapter({ fallback: '404.html' }),
			paths: {
				base,
				relative: false,
				origin: process.env.SITE_ORIGIN ?? 'https://alik532ua.github.io'
			},
			csp: {
				mode: 'hash',
				directives: {
					'default-src': ['self'],
					'script-src': ['self'],
					'style-src': ['self', 'unsafe-inline'],
					'font-src': ['self'],
					'img-src': ['self', 'data:'],
					'connect-src': ['self'],
					'base-uri': ['self'],
					'form-action': ['none']
				}
			},
			prerender: {
				entries: [
					'*',
					...['', '/en'].flatMap((lang) =>
						['', '/shots', '/plans', '/support', '/contact'].map(
							(page) => (lang + page || '/') as `/${string}`
						)
					)
				]
			}
		})
	]
});
