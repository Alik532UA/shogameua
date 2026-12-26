<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import IconDeviceGamepad2 from '@tabler/icons-svelte/icons/device-gamepad-2';
	import IconBriefcase from '@tabler/icons-svelte/icons/briefcase';
	import IconHeart from '@tabler/icons-svelte/icons/heart';
	import IconMoon from '@tabler/icons-svelte/icons/moon';
	import IconPhoto from '@tabler/icons-svelte/icons/photo';
	import IconRoute from '@tabler/icons-svelte/icons/route';
	import IconSun from '@tabler/icons-svelte/icons/sun';
	import { pages, visiblePages } from '#lib/config/pages.ts';
	import type { KnitTheme } from '#lib/knit/startKnit.ts';
	import { dictionary, langParam, languageOf } from '#lib/i18n/index.ts';

	interface Props {
		theme: KnitTheme;
		onToggleTheme: () => void;
	}

	let { theme, onToggleTheme }: Props = $props();

	const lang = $derived(languageOf(page.params.lang));
	const t = $derived(dictionary(lang));
	const icons = {
		game: IconDeviceGamepad2,
		shots: IconPhoto,
		plans: IconRoute,
		support: IconHeart,
		contact: IconBriefcase
	};
	const current = $derived(pages.find((item) => item.route === page.route.id) ?? pages[0]);
	const other = $derived(resolve(current.route, { lang: langParam(lang === 'uk' ? 'en' : 'uk') }));
	const themeLabel = $derived(theme === 'dark' ? t.theme.toLight : t.theme.toDark);
</script>

<header class="tabs">
	<nav>
		{#each visiblePages as item (item.id)}
			{@const Icon = icons[item.id]}
			<a
				class="tab patch"
				class:gold={page.route.id === item.route}
				href={resolve(item.route, { lang: langParam(lang) })}
				aria-current={page.route.id === item.route ? 'page' : undefined}
				data-testid="tab-{item.id}"
			>
				<Icon size={22} aria-hidden="true" />
				<span>{t.nav[item.id]}</span>
			</a>
		{/each}
	</nav>
	<div class="header-tools">
		<button
			type="button"
			class="theme-toggle patch"
			aria-label={themeLabel}
			aria-pressed={theme === 'light'}
			title={themeLabel}
			onclick={onToggleTheme}
			data-testid="theme-toggle"
		>
			{#if theme === 'dark'}
				<IconSun size={18} aria-hidden="true" />
			{:else}
				<IconMoon size={18} aria-hidden="true" />
			{/if}
		</button>
		<a
			class="language patch"
			href={other}
			aria-label={t.switchLanguage.aria}
			data-testid="language"
		>
			{t.switchLanguage.label}
		</a>
	</div>
</header>
