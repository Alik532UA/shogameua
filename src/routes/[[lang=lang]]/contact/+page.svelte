<script lang="ts">
	import { page } from '$app/state';
	import telegramIcon from '#lib/assets/social/message_telegram_512.svg';
	import viberIcon from '#lib/assets/social/message_viber_512.svg';
	import whatsappIcon from '#lib/assets/social/message_whatsapp_512.svg';
	import linkedinIcon from '#lib/assets/social/message_linkedin_512.svg';
	import { contacts } from '#lib/config/links.ts';
	import { dictionary, languageOf } from '#lib/i18n/index.ts';
	import ActionLink from '#lib/components/ActionLink.svelte';
	import Seo from '#lib/components/Seo.svelte';

	const lang = $derived(languageOf(page.params.lang));
	const t = $derived(dictionary(lang));
	const icons = {
		telegram: telegramIcon,
		viber: viberIcon,
		whatsapp: whatsappIcon,
		linkedin: linkedinIcon
	};
</script>

<Seo
	title="{t.contact.title} — {t.siteName}"
	description={t.contact.text}
	{lang}
	route="/[[lang=lang]]/contact"
/>

<section class="view">
	<h1>{t.contact.title}</h1>
	<p class="lead">{t.contact.text}</p>
	<ul class="contacts">
		{#each contacts as contact (contact.id)}
			<li>
				<ActionLink url={contact.url} soon={t.soon} testid="contact-{contact.id}">
					<img src={icons[contact.id]} alt="" width="32" height="32" />
					{contact.label}
				</ActionLink>
			</li>
		{/each}
	</ul>
</section>
