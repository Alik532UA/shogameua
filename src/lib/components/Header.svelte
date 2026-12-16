<script lang="ts">
	import { page } from '$app/state';
	import { asset, resolve } from '$app/paths';
	import { dictionary, langParam, languageOf } from '#lib/i18n/index.ts';

	const lang = $derived(languageOf(page.params.lang));
	const t = $derived(dictionary(lang));
	const home = $derived(resolve('/[[lang=lang]]', { lang: langParam(lang) }));
	const plans = $derived(resolve('/[[lang=lang]]/plans', { lang: langParam(lang) }));
	const onPlans = $derived(page.route.id?.endsWith('/plans') ?? false);
	const other = $derived(
		resolve(onPlans ? '/[[lang=lang]]/plans' : '/[[lang=lang]]', {
			lang: langParam(lang === 'uk' ? 'en' : 'uk')
		})
	);
</script>

<header class="header">
	<a class="brand" href={home} data-testid="header-home">
		<img src={asset('img/icon.png')} alt="" width="40" height="40" />
		<span>{t.siteName}</span>
	</a>
	<nav>
		<!-- eslint-disable svelte/no-navigation-without-resolve -- resolve() плюс якір -->
		<a href="{home}#play">{t.nav.play}</a>
		<a href="{home}#support">{t.nav.support}</a>
		<a href={plans} aria-current={onPlans ? 'page' : undefined}>{t.nav.plans}</a>
		<a href="{home}#contact">{t.nav.contact}</a>
		<!-- eslint-enable svelte/no-navigation-without-resolve -->
		<a
			class="language"
			href={other}
			aria-label={t.switchLanguage.aria}
			data-testid="header-language"
		>
			{t.switchLanguage.label}
		</a>
	</nav>
</header>
