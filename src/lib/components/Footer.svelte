<script lang="ts">
	import { page } from '$app/state';
	import { asset } from '$app/paths';
	import IconBrandFacebook from '@tabler/icons-svelte/icons/brand-facebook';
	import IconBrandInstagram from '@tabler/icons-svelte/icons/brand-instagram';
	import IconBrandReddit from '@tabler/icons-svelte/icons/brand-reddit';
	import IconBrandTelegram from '@tabler/icons-svelte/icons/brand-telegram';
	import IconBrandTiktok from '@tabler/icons-svelte/icons/brand-tiktok';
	import IconBrandX from '@tabler/icons-svelte/icons/brand-x';
	import IconBrandYoutube from '@tabler/icons-svelte/icons/brand-youtube';
	import { dictionary, languageOf } from '#lib/i18n/index.ts';
	import { socials } from '#lib/config/links.ts';
	import ActionLink from './ActionLink.svelte';

	const t = $derived(dictionary(languageOf(page.params.lang)));
	const icons = {
		youtube: IconBrandYoutube,
		tiktok: IconBrandTiktok,
		instagram: IconBrandInstagram,
		telegram: IconBrandTelegram,
		facebook: IconBrandFacebook,
		x: IconBrandX,
		reddit: IconBrandReddit
	};
</script>

<footer class="footer" style="--wave-image: url({asset('img/wave.png')})">
	<h2>{t.footer.follow}</h2>
	<ul class="socials">
		{#each socials as social (social.id)}
			{@const Icon = icons[social.id]}
			<li>
				<ActionLink url={social.url} soon={t.soon} variant="chip" testid="social-{social.id}">
					<Icon size={20} aria-hidden="true" />
					{social.label}
				</ActionLink>
			</li>
		{/each}
	</ul>
	<p>
		© 2026 {t.siteName}. {t.footer.rights}
		{t.footer.map}
		<a href="https://www.openstreetmap.org/copyright" rel="noopener noreferrer">
			OpenStreetMap contributors
		</a>.
	</p>
</footer>
