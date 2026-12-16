/** Генерує `build/sitemap.xml` з канонічних адрес зібраних сторінок. */
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BUILD_DIR = 'build';

function htmlFiles(dir) {
	return readdirSync(dir).flatMap((entry) => {
		const full = join(dir, entry);
		if (statSync(full).isDirectory()) return htmlFiles(full);
		return entry.endsWith('.html') && entry !== '404.html' ? [full] : [];
	});
}

const urls = htmlFiles(BUILD_DIR)
	.map((file) => readFileSync(file, 'utf8').match(/<link rel="canonical" href="([^"]+)"/)?.[1])
	.filter(Boolean)
	.sort();

if (urls.length === 0) {
	throw new Error('У збірці немає жодної сторінки з канонічною адресою.');
}

writeFileSync(
	join(BUILD_DIR, 'sitemap.xml'),
	`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
		.map((url) => `  <url><loc>${url}</loc></url>`)
		.join('\n')}\n</urlset>\n`
);
console.log(`sitemap.xml: ${urls.length}`);
