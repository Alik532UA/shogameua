<script lang="ts">
	import { page } from '$app/state';
	import { dictionary, languageOf } from '#lib/i18n/index.ts';
	import Pager from '#lib/components/Pager.svelte';
	import Seo from '#lib/components/Seo.svelte';

	const lang = $derived(languageOf(page.params.lang));
	const t = $derived(dictionary(lang));
	const columns = $derived([t.plans.done, t.plans.doing, t.plans.planned]);
</script>

<Seo
	title="{t.plans.title} — {t.siteName}"
	description={t.plans.lead}
	{lang}
	route="/[[lang=lang]]/plans"
/>

<section class="view">
	<h1>{t.plans.title}</h1>
	<Pager count={columns.length} previous={t.pager.previous} next={t.pager.next} spreadOnWide>
		{#snippet screen(index)}
			{@const column = columns[index]}
			{#if column}
				<h2 class="patch label" class:gold={index === 1}>{column.title}</h2>
				<ul class="list">
					{#each column.items as item (item)}
						<li>{item}</li>
					{/each}
				</ul>
			{/if}
		{/snippet}
	</Pager>
</section>
