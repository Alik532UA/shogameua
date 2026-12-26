<script lang="ts">
	import { onMount, type Snippet } from 'svelte';
	import { page } from '$app/state';
	import { asset } from '$app/paths';
	import '@fontsource-variable/nunito';
	import '../app.css';
	import { dictionary, languageOf } from '#lib/i18n/index.ts';
	import type { KnitTheme } from '#lib/knit/startKnit.ts';
	import KnitBackground from '#lib/components/KnitBackground.svelte';
	import ThreadCursor from '#lib/components/ThreadCursor.svelte';
	import Tabs from '#lib/components/Tabs.svelte';
	import Footer from '#lib/components/Footer.svelte';

	let { children }: { children?: Snippet } = $props();
	const t = $derived(dictionary(languageOf(page.params.lang)));
	// За замовчуванням темна; на клієнті підхоплюємо світлу, якщо її явно вибрано у браузері.
	let theme = $state<KnitTheme>('dark');

	onMount(() => {
		if (window.matchMedia('(prefers-color-scheme: light)').matches) {
			theme = 'light';
		}
	});

	$effect(() => {
		document.documentElement.dataset.theme = theme;
	});

	// Перемикання мови в браузері не перезавантажує документ, тож lang ставимо самі.
	$effect(() => {
		document.documentElement.lang = languageOf(page.params.lang);
	});
</script>

<KnitBackground {theme} />
<div
	class="shell"
	style="--needle: url({asset('svg/cursor/needle.svg')}); --hook: url({asset(
		'svg/cursor/hook.svg'
	)}); --knit-cream: url({asset('svg/knit-cream.svg')}); --knit-gold: url({asset(
		'svg/knit-gold.svg'
	)})"
>
	<a class="skip-link patch gold" href="#main-content" data-testid="skip-link">{t.skipToContent}</a>
	<Tabs {theme} onToggleTheme={() => (theme = theme === 'dark' ? 'light' : 'dark')} />
	<main id="main-content" tabindex="-1">
		{@render children?.()}
	</main>
	<Footer />
</div>
<ThreadCursor />
