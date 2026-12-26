import { redirect } from '@sveltejs/kit';
import { resolve } from '$app/paths';
import { cooperationEnabled } from '#lib/config/pages.ts';
import { langParam, languageOf } from '#lib/i18n/index.ts';

/** Поки «Співпрацю» приховано, старі прямі посилання ведуть на головну тією ж мовою. */
export function load({ params }: { params: { lang?: string } }) {
	if (!cooperationEnabled) {
		redirect(307, resolve('/[[lang=lang]]', { lang: langParam(languageOf(params.lang)) }));
	}
}
