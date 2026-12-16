<script lang="ts">
	import { page } from '$app/state';
	import { asset, resolve } from '$app/paths';
	import { langParam, type Language } from '#lib/i18n/index.ts';
	import type { PageRoute } from '#lib/config/pages.ts';

	interface Props {
		title: string;
		description: string;
		lang: Language;
		route: PageRoute;
	}

	let { title, description, lang, route }: Props = $props();

	const absolute = (target: Language) =>
		new URL(resolve(route, { lang: langParam(target) }), page.url.origin).href;
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href={absolute(lang)} />
	<link rel="alternate" hreflang="uk" href={absolute('uk')} />
	<link rel="alternate" hreflang="en" href={absolute('en')} />
	<link rel="alternate" hreflang="x-default" href={absolute('en')} />
	<meta property="og:type" content="website" />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content={absolute(lang)} />
	<meta property="og:image" content={new URL(asset('img/og.jpg'), page.url.origin).href} />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>
