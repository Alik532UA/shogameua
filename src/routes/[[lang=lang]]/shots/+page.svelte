<script lang="ts">
	import { page } from '$app/state';
	import { asset } from '$app/paths';
	import { dictionary, languageOf } from '#lib/i18n/index.ts';
	import Pager from '#lib/components/Pager.svelte';
	import Seo from '#lib/components/Seo.svelte';

	const lang = $derived(languageOf(page.params.lang));
	const t = $derived(dictionary(lang));
	const shots = [
		{ id: 'street', file: asset('images/street.jpg') },
		{ id: 'opera', file: asset('images/opera-autumn.jpg') },
		{ id: 'council', file: asset('images/city-council.jpg') },
		{ id: 'kirkha', file: asset('images/kirkha.jpg') },
		{ id: 'aerial', file: asset('images/aerial.jpg') }
	] as const;
</script>

<Seo
	title="{t.shots.title} — {t.siteName}"
	description={t.description}
	{lang}
	route="/[[lang=lang]]/shots"
/>

<section class="view">
	<h1 class="visually-hidden">{t.shots.title}</h1>
	<Pager count={shots.length} previous={t.pager.previous} next={t.pager.next}>
		{#snippet screen(index)}
			{@const shot = shots[index]}
			{#if shot}
				<figure>
					<img src={shot.file} alt="" width="1920" height="1080" />
					<figcaption>{t.shots.items[shot.id]}</figcaption>
				</figure>
			{/if}
		{/snippet}
	</Pager>
</section>
