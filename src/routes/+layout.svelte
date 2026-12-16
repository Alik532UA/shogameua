<script lang="ts">
	import type { Snippet } from 'svelte';
	import { page } from '$app/state';
	import '@fontsource-variable/nunito';
	import '../app.css';
	import { languageOf } from '#lib/i18n/index.ts';
	import Header from '#lib/components/Header.svelte';
	import Footer from '#lib/components/Footer.svelte';

	let { children }: { children?: Snippet } = $props();

	// Перемикання мови в браузері не перезавантажує документ, тож lang ставимо самі.
	$effect(() => {
		document.documentElement.lang = languageOf(page.params.lang);
	});
</script>

<Header />
<main>
	{@render children?.()}
</main>
<Footer />
