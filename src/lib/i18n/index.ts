import { en } from './locales/en';
import { uk, type Dictionary } from './locales/uk';

export type Language = 'uk' | 'en';

export type { Dictionary };

export function languageOf(param: string | undefined): Language {
	return param === 'en' ? 'en' : 'uk';
}

export function dictionary(lang: Language): Dictionary {
	return lang === 'en' ? en : uk;
}

/** Значення параметра `[[lang]]` у маршруті для мови. */
export function langParam(lang: Language): 'en' | undefined {
	return lang === 'en' ? 'en' : undefined;
}
