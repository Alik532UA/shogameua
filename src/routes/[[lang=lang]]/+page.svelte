<script lang="ts">
	import { page } from '$app/state';
	import IconBrandSteam from '@tabler/icons-svelte/icons/brand-steam';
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
	<div class="release">
		<ActionLink
			url={links.steam || links.news}
			soon={t.soon}
			variant="primary"
			testid="home-release"
		>
			<IconBrandSteam size={32} aria-hidden="true" />
			<span class="lines">
				<span>{t.home.steam}</span>
				<span class="hint">{links.steam ? t.home.wishlist : t.home.news}</span>
			</span>
		</ActionLink>
	</div>
</section>
