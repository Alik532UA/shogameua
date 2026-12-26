<script lang="ts">
	import { page } from '$app/state';
	import { asset, resolve } from '$app/paths';
	import IconCalendarRepeat from '@tabler/icons-svelte/icons/calendar-repeat';
	import IconHeart from '@tabler/icons-svelte/icons/heart';
	import IconShare from '@tabler/icons-svelte/icons/share';
	import { links } from '#lib/config/links.ts';
	import { dictionary, langParam, languageOf } from '#lib/i18n/index.ts';
	import ActionLink from '#lib/components/ActionLink.svelte';
	import Pager from '#lib/components/Pager.svelte';
	import Seo from '#lib/components/Seo.svelte';

	const lang = $derived(languageOf(page.params.lang));
	const t = $derived(dictionary(lang));

	let copied = $state(false);
	let copiedTimer: ReturnType<typeof setTimeout> | undefined;

	$effect(() => () => clearTimeout(copiedTimer));

	/** Ділимося головною сторінкою: другові потрібна гра, а не вікно донатів. */
	async function share(): Promise<void> {
		const home = resolve('/[[lang=lang]]', { lang: langParam(lang) });
		const url = new URL(home, window.location.origin).href;
		try {
			if (navigator.share) {
				await navigator.share({ title: t.title, text: t.description, url });
			} else {
				await navigator.clipboard.writeText(url);
				copied = true;
				clearTimeout(copiedTimer);
				copiedTimer = setTimeout(() => {
					copied = false;
				}, 3000);
			}
		} catch {
			// Людина закрила вікно «поділитися» або браузер не дав доступ до буфера.
			copied = false;
		}
	}
</script>

<Seo
	title="{t.support.title} — {t.siteName}"
	description={t.support.text}
	{lang}
	route="/[[lang=lang]]/support"
/>

<section class="view support">
	<div class="support-main">
		<h1>{t.support.title}</h1>
		<Pager count={2} previous={t.pager.previous} next={t.pager.next} stackWhenTall>
			{#snippet screen(index)}
				<div class="block">
					{#if index === 0}
						<p class="lead">{t.support.text}</p>
						<div class="actions">
							<ActionLink url={links.jar} soon={t.soon} variant="primary" testid="support-jar">
								<IconHeart size={22} aria-hidden="true" />
								{t.support.jar}
							</ActionLink>
							<!-- «Базу» показуємо лише коли вона є: «скоро» відкладає донат на потім. -->
							{#if links.baza}
								<ActionLink url={links.baza} soon={t.soon} testid="support-baza">
									<IconCalendarRepeat size={22} aria-hidden="true" />
									{t.support.baza}
								</ActionLink>
							{/if}
						</div>
					{:else}
						<p class="note">{t.support.shareText}</p>
						<div class="actions">
							<button type="button" class="btn patch" onclick={share} data-testid="support-share">
								<IconShare size={22} aria-hidden="true" />
								{t.support.share}
							</button>
							<span role="status">{copied ? t.support.copied : ''}</span>
						</div>
					{/if}
				</div>
			{/snippet}
		</Pager>
	</div>
	{#if links.jar}
		<figure class="jar-qr patch" data-testid="support-qr">
			<img src={asset('images/jar-qr.png')} alt={t.support.qrAlt} width="444" height="444" />
			<figcaption>{t.support.qr}</figcaption>
		</figure>
	{/if}
</section>
