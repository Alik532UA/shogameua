import type { Handle } from '@sveltejs/kit/hooks';

/** Ставить `lang` на `<html>` у зібраному (prerender) HTML кожної сторінки. */
export const handle: Handle = ({ event, resolve }) => {
	const lang = event.params.lang === 'en' ? 'en' : 'uk';
	return resolve(event, {
		transformPageChunk: ({ html }) => html.replace('%lang%', lang)
	});
};
