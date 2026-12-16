<script lang="ts">
	import { page } from '$app/state';
	import IconCircleCheck from '@tabler/icons-svelte/icons/circle-check';
	import IconRocket from '@tabler/icons-svelte/icons/rocket';
	import IconTool from '@tabler/icons-svelte/icons/tool';
	import { dictionary, languageOf } from '#lib/i18n/index.ts';
	import Seo from '#lib/components/Seo.svelte';

	const lang = $derived(languageOf(page.params.lang));
	const t = $derived(dictionary(lang));
	const columns = $derived([
		{ id: 'done', icon: IconCircleCheck, ...t.plans.done },
		{ id: 'doing', icon: IconTool, ...t.plans.doing },
		{ id: 'planned', icon: IconRocket, ...t.plans.planned }
	]);
</script>

<Seo
	title="{t.plans.title} — {t.siteName}"
	description={t.plans.lead}
	{lang}
	route="/[[lang=lang]]/plans"
/>

<section class="section">
	<h1>{t.plans.title}</h1>
	<p class="lead">{t.plans.lead}</p>
	<div class="grid columns">
		{#each columns as column (column.id)}
			{@const Icon = column.icon}
			<section class="card" data-testid="plans-{column.id}">
				<h2><Icon size={26} aria-hidden="true" /> {column.title}</h2>
				<ul class="list">
					{#each column.items as item (item)}
						<li>{item}</li>
					{/each}
				</ul>
			</section>
		{/each}
	</div>
</section>
