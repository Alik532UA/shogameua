<script lang="ts">
	import { onMount, type Snippet } from 'svelte';
	import { page } from '$app/state';
	import { asset } from '$app/paths';
	import '@fontsource-variable/nunito';
	import '../app.css';
	import { dictionary, languageOf } from '#lib/i18n/index.ts';
	import type { KnitMode } from '#lib/knit/startKnit.ts';
	import BgDebugSwitcher from '#lib/components/BgDebugSwitcher.svelte';
	import KnitBackground from '#lib/components/KnitBackground.svelte';
	import ThreadCursor from '#lib/components/ThreadCursor.svelte';
	import Tabs from '#lib/components/Tabs.svelte';
	import Footer from '#lib/components/Footer.svelte';

	let { children }: { children?: Snippet } = $props();
	const t = $derived(dictionary(languageOf(page.params.lang)));
	let bgMode = $state<KnitMode>(1);

	onMount(() => {
		const raw = new URLSearchParams(window.location.search).get('bg');
		if (raw === '0' || raw === '1' || raw === '2' || raw === '3') {
			bgMode = Number(raw) as KnitMode;
		}
	});

	// Перемикання мови в браузері не перезавантажує документ, тож lang ставимо самі.
	$effect(() => {
		document.documentElement.lang = languageOf(page.params.lang);
	});
</script>

<KnitBackground mode={bgMode} />
<BgDebugSwitcher mode={bgMode} onSelect={(next) => (bgMode = next)} labels={t.bgDebug} />
<div
	class="shell"
	style="--needle: url({asset('svg/cursor/needle.svg')}); --hook: url({asset(
		'svg/cursor/hook.svg'
	)}); --knit-cream: url({asset('svg/knit-cream.svg')}); --knit-gold: url({asset(
		'svg/knit-gold.svg'
	)})"
>
	<a class="skip-link patch gold" href="#main-content" data-testid="skip-link">{t.skipToContent}</a>
	<Tabs />
	<main id="main-content" tabindex="-1">
		{@render children?.()}
	</main>
	<Footer />
</div>
<ThreadCursor />
