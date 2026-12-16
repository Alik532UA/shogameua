<script lang="ts">
	import type { Snippet } from 'svelte';
	import { page } from '$app/state';
	import { asset } from '$app/paths';
	import '@fontsource-variable/nunito';
	import '../app.css';
	import { languageOf } from '#lib/i18n/index.ts';
	import KnitBackground from '#lib/components/KnitBackground.svelte';
	import ThreadCursor from '#lib/components/ThreadCursor.svelte';
	import Tabs from '#lib/components/Tabs.svelte';
	import Footer from '#lib/components/Footer.svelte';

	let { children }: { children?: Snippet } = $props();

	// Перемикання мови в браузері не перезавантажує документ, тож lang ставимо самі.
	$effect(() => {
		document.documentElement.lang = languageOf(page.params.lang);
	});
</script>

<KnitBackground />
<div
	class="shell"
	style="--needle: url({asset('img/cursor/needle.svg')}); --hook: url({asset(
		'img/cursor/hook.svg'
	)}); --knit-cream: url({asset('img/knit-cream.svg')}); --knit-gold: url({asset(
		'img/knit-gold.svg'
	)})"
>
	<Tabs />
	<main>
		{@render children?.()}
	</main>
	<Footer />
</div>
<ThreadCursor />
