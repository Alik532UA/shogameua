<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { dictionary, languageOf } from '#lib/i18n/index.ts';

	const t = $derived(dictionary(languageOf(page.params.lang)));
</script>

<section class="section">
	<h1>{page.status}</h1>
	<p>{t.notFound.title}</p>
	<p><a class="btn primary" href={resolve('/[[lang=lang]]', {})}>{t.notFound.home}</a></p>
</section>
