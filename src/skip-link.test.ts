import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const layout = readFileSync('src/routes/+layout.svelte', 'utf8');

describe('посилання «Перейти до вмісту»', () => {
	it('стоїть перед вкладками, а його ціль приймає фокус', () => {
		const link = layout.indexOf('href="#main-content"');
		expect(link).toBeGreaterThan(0);
		expect(link).toBeLessThan(layout.indexOf('<Tabs />'));
		expect(layout).toContain('<main id="main-content" tabindex="-1">');
	});
});
