<script lang="ts">
	import { page } from '$app/state';
	import IconBrandFacebook from '@tabler/icons-svelte/icons/brand-facebook';
	import IconBrandInstagram from '@tabler/icons-svelte/icons/brand-instagram';
	import IconBrandLinkedin from '@tabler/icons-svelte/icons/brand-linkedin';
	import IconBrandReddit from '@tabler/icons-svelte/icons/brand-reddit';
	import IconBrandTelegram from '@tabler/icons-svelte/icons/brand-telegram';
	import IconBrandThreads from '@tabler/icons-svelte/icons/brand-threads';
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
		threads: IconBrandThreads,
		telegram: IconBrandTelegram,
		facebook: IconBrandFacebook,
		x: IconBrandX,
		linkedin: IconBrandLinkedin,
		reddit: IconBrandReddit
	};
</script>

<footer class="footer">
	<ul class="socials" aria-label={t.footer.follow}>
		{#each socials as social (social.id)}
			{@const Icon = icons[social.id]}
			<li>
				<ActionLink
					url={social.url}
					soon={t.soon}
					label={social.label}
					variant="round"
					testid="social-{social.id}"
				>
					<Icon size={22} aria-hidden="true" />
				</ActionLink>
			</li>
		{/each}
	</ul>
</footer>
