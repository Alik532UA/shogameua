<script lang="ts">
	import { page } from '$app/state';
	import IconPlayerPlay from '@tabler/icons-svelte/icons/player-play';
	import { links } from '#lib/config/links.ts';
	import { dictionary, languageOf } from '#lib/i18n/index.ts';
	import ActionLink from '#lib/components/ActionLink.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import YarnLogo from '#lib/components/YarnLogo.svelte';

	const lang = $derived(languageOf(page.params.lang));
	const t = $derived(dictionary(lang));
</script>

<Seo title={t.title} description={t.description} {lang} route="/[[lang=lang]]" />

<section class="view">
	<h1 class="visually-hidden">{t.siteName}</h1>
	<YarnLogo word={t.siteName} maxHeight="34vh" />
	<div class="play">
		<ActionLink url={links.play} soon={t.soon} variant="primary" testid="play">
			<IconPlayerPlay size={28} aria-hidden="true" />
			{t.home.play}
		</ActionLink>
	</div>
	<p class="lead">{t.home.lead}</p>
	<p class="note">{t.home.note}</p>
</section>
