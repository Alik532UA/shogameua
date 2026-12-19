<script lang="ts">
	import { page } from '$app/state';
	import IconAd2 from '@tabler/icons-svelte/icons/ad-2';
	import IconCrown from '@tabler/icons-svelte/icons/crown';
	import IconHeartHandshake from '@tabler/icons-svelte/icons/heart-handshake';
	import telegramIcon from '#lib/assets/social/message_telegram_512.svg';
	import viberIcon from '#lib/assets/social/message_viber_512.svg';
	import whatsappIcon from '#lib/assets/social/message_whatsapp_512.svg';
	import linkedinIcon from '#lib/assets/social/message_linkedin_512.svg';
	import { contacts } from '#lib/config/links.ts';
	import { dictionary, languageOf } from '#lib/i18n/index.ts';
	import ActionLink from '#lib/components/ActionLink.svelte';
	import Pager from '#lib/components/Pager.svelte';
	import Seo from '#lib/components/Seo.svelte';

	const lang = $derived(languageOf(page.params.lang));
	const t = $derived(dictionary(lang));
	const icons = {
		telegram: telegramIcon,
		viber: viberIcon,
		whatsapp: whatsappIcon,
		linkedin: linkedinIcon
	};
	const options = $derived([
		{ id: 'ads', icon: IconAd2, ...t.contact.options.ads },
		{ id: 'sponsor', icon: IconCrown, ...t.contact.options.sponsor },
		{ id: 'patron', icon: IconHeartHandshake, ...t.contact.options.patron }
	]);
</script>

<Seo
	title="{t.contact.title} — {t.siteName}"
	description={t.contact.text}
	{lang}
	route="/[[lang=lang]]/contact"
/>

<section class="view partnership">
	<h1>{t.contact.title}</h1>
	<p class="lead">{t.contact.text}</p>
	<Pager count={options.length} previous={t.pager.previous} next={t.pager.next} spreadOnWide>
		{#snippet screen(index)}
			{@const option = options[index]}
			{#if option}
				{@const Icon = option.icon}
				<article
					class="offer patch"
					class:gold={option.id === 'patron'}
					data-testid="offer-{option.id}"
				>
					<h2>
						<Icon size={28} aria-hidden="true" />
						{option.title}
					</h2>
					<p>{option.text}</p>
				</article>
			{/if}
		{/snippet}
	</Pager>
	<p class="note limits" data-testid="offer-limits">{t.contact.limits}</p>
	<p class="note write-me">{t.contact.writeMe}</p>
	<ul class="contacts">
		{#each contacts as contact (contact.id)}
			<li>
				<ActionLink url={contact.url} soon={t.soon} testid="contact-{contact.id}">
					<img src={icons[contact.id]} alt="" width="32" height="32" />
					<span class="name">{contact.label}</span>
				</ActionLink>
			</li>
		{/each}
	</ul>
</section>
