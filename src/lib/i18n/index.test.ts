import { describe, expect, it } from 'vitest';
import { dictionary, langParam, languageOf } from './index';

function collectKeys(obj: object, prefix = ''): string[] {
	return Object.entries(obj).flatMap(([key, value]) => {
		const path = prefix ? `${prefix}.${key}` : key;
		if (value && typeof value === 'object' && !Array.isArray(value)) {
			return collectKeys(value, path);
		}
		return [path];
	});
}

describe('i18n', () => {
	it('languageOf повертає en лише для "en", інакше uk', () => {
		expect(languageOf('en')).toBe('en');
		expect(languageOf(undefined)).toBe('uk');
		expect(languageOf('uk')).toBe('uk');
		expect(languageOf('other')).toBe('uk');
	});

	it('langParam повертає "en" для англійської та undefined для української', () => {
		expect(langParam('en')).toBe('en');
		expect(langParam('uk')).toBeUndefined();
	});

	it('словники uk і en мають однаковий набір ключів', () => {
		expect(collectKeys(dictionary('en')).sort()).toEqual(collectKeys(dictionary('uk')).sort());
	});
});
