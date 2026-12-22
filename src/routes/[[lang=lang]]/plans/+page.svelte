<script lang="ts">
	import { page } from '$app/state';
	import { dictionary, languageOf } from '#lib/i18n/index.ts';
	import PlansBoard from '#lib/components/PlansBoard.svelte';
	import Seo from '#lib/components/Seo.svelte';

	const lang = $derived(languageOf(page.params.lang));
	const t = $derived(dictionary(lang));
</script>

<Seo
	title="{t.plans.title} — {t.siteName}"
	description={t.plans.lead}
	{lang}
	route="/[[lang=lang]]/plans"
/>

<section class="view plans">
	<h1>{t.plans.title}</h1>
	<p class="lead">{t.plans.lead}</p>
	<PlansBoard text={t.plans} previous={t.pager.previous} next={t.pager.next} />
</section>
