<script lang="ts">
	import { page } from '$app/state';
	import { asset } from '$app/paths';
	import { dictionary, languageOf } from '#lib/i18n/index.ts';
	import Carousel from '#lib/components/Carousel.svelte';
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
	const slides = $derived(shots.map((shot) => ({ ...shot, caption: t.shots.items[shot.id] })));
</script>

<Seo
	title="{t.shots.title} — {t.siteName}"
	description={t.description}
	{lang}
	route="/[[lang=lang]]/shots"
/>

<section class="view">
	<h1 class="visually-hidden">{t.shots.title}</h1>
	<Carousel {slides} label={t.shots.title} previous={t.pager.previous} next={t.pager.next} />
</section>
