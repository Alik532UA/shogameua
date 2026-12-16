<script lang="ts">
	import { page } from '$app/state';
	import { asset } from '$app/paths';
	import IconCar from '@tabler/icons-svelte/icons/car';
	import IconDroplet from '@tabler/icons-svelte/icons/droplet';
	import IconHammer from '@tabler/icons-svelte/icons/hammer';
	import IconHeart from '@tabler/icons-svelte/icons/heart';
	import IconLeaf from '@tabler/icons-svelte/icons/leaf';
	import IconMapPin from '@tabler/icons-svelte/icons/map-pin';
	import IconMessages from '@tabler/icons-svelte/icons/messages';
	import IconPlayerPlay from '@tabler/icons-svelte/icons/player-play';
	import IconShare from '@tabler/icons-svelte/icons/share';
	import telegramIcon from '#lib/assets/social/message_telegram_512.svg';
	import viberIcon from '#lib/assets/social/message_viber_512.svg';
	import whatsappIcon from '#lib/assets/social/message_whatsapp_512.svg';
	import linkedinIcon from '#lib/assets/social/message_linkedin_512.svg';
	import { contacts, links } from '#lib/config/links.ts';
	import { dictionary, languageOf } from '#lib/i18n/index.ts';
	import ActionLink from '#lib/components/ActionLink.svelte';
	import Seo from '#lib/components/Seo.svelte';

	const lang = $derived(languageOf(page.params.lang));
	const t = $derived(dictionary(lang));

	const featureIcons = [IconMapPin, IconLeaf, IconMessages, IconDroplet, IconCar, IconHammer];
	const contactIcons = {
		telegram: telegramIcon,
		viber: viberIcon,
		whatsapp: whatsappIcon,
		linkedin: linkedinIcon
	};
	const shots = [
		{ id: 'opera', file: asset('img/opera.jpg') },
		{ id: 'stairs', file: asset('img/stairs.jpg') },
		{ id: 'aerial', file: asset('img/aerial.jpg') }
	] as const;

	let copied = $state(false);

	async function share(): Promise<void> {
		const url = window.location.origin + window.location.pathname;
		try {
			if (navigator.share) {
				await navigator.share({ title: t.title, text: t.description, url });
			} else {
				await navigator.clipboard.writeText(url);
				copied = true;
			}
		} catch {
			// Людина закрила вікно «поділитися» або браузер не дав доступ до буфера.
			copied = false;
		}
	}
</script>

<Seo title={t.title} description={t.description} {lang} route="/[[lang=lang]]" />

<section class="hero" id="play" style="--hero: url({asset('img/street.jpg')})">
	<div class="hero-content">
		<h1>{t.hero.title}</h1>
		<p class="lead">{t.hero.lead}</p>
		<div class="actions">
			<ActionLink url={links.play} soon={t.soon} variant="primary" testid="hero-play">
				<IconPlayerPlay size={22} aria-hidden="true" />
				{t.hero.play}
			</ActionLink>
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- якір на цій сторінці -->
			<a class="btn secondary" href="#support" data-testid="hero-support">
				<IconHeart size={22} aria-hidden="true" />
				{t.hero.support}
			</a>
		</div>
		<p class="note">{t.hero.note}</p>
	</div>
</section>

<section class="section">
	<h2>{t.features.title}</h2>
	<ul class="grid features">
		{#each t.features.items as item, index (item.title)}
			{@const Icon = featureIcons[index]}
			<li class="card">
				{#if Icon}<Icon size={32} aria-hidden="true" />{/if}
				<h3>{item.title}</h3>
				<p>{item.text}</p>
			</li>
		{/each}
	</ul>
</section>

<section class="section">
	<h2>{t.gallery.title}</h2>
	<ul class="grid gallery">
		{#each shots as shot (shot.id)}
			<li>
				<img
					src={shot.file}
					alt={t.gallery.alts[shot.id]}
					width="1280"
					height="720"
					loading="lazy"
				/>
			</li>
		{/each}
	</ul>
</section>

<section class="section support" id="support">
	<h2>{t.support.title}</h2>
	<p class="lead">{t.support.text}</p>
	<div class="actions">
		<ActionLink url={links.jar} soon={t.soon} variant="primary" testid="support-jar">
			<IconHeart size={22} aria-hidden="true" />
			{t.support.jar}
		</ActionLink>
		<ActionLink url={links.baza} soon={t.soon} testid="support-baza">
			{t.support.baza}
		</ActionLink>
	</div>
	<p>{t.support.shareText}</p>
	<div class="actions">
		<button type="button" class="btn secondary" onclick={share} data-testid="support-share">
			<IconShare size={22} aria-hidden="true" />
			{t.support.share}
		</button>
		<span role="status">{copied ? t.support.copied : ''}</span>
	</div>
</section>

<section class="section" id="contact">
	<h2>{t.contact.title}</h2>
	<p>{t.contact.text}</p>
	<ul class="contacts">
		{#each contacts as contact (contact.id)}
			<li>
				<ActionLink url={contact.url} soon={t.soon} variant="chip" testid="contact-{contact.id}">
					<img src={contactIcons[contact.id]} alt="" width="28" height="28" />
					{contact.label}
				</ActionLink>
			</li>
		{/each}
	</ul>
</section>
