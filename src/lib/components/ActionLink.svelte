<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		/** Зовнішня адреса; порожня — кнопка неактивна з позначкою «скоро». */
		url: string;
		soon: string;
		/** Назва для читача екрана й підказки, коли в кнопці лише значок. */
		label?: string;
		variant?: 'primary' | 'secondary' | 'round';
		testid: string;
		children: Snippet;
	}

	let { url, soon, label, variant = 'secondary', testid, children }: Props = $props();

	const classes = $derived(`btn patch ${variant === 'primary' ? 'gold' : ''} ${variant}`);
</script>

{#if url}
	<!-- Усі зовнішні посилання сайту проходять тут, тому виняток для resolve() один. -->
	<!-- eslint-disable svelte/no-navigation-without-resolve -->
	<a
		class={classes}
		href={url}
		title={label}
		aria-label={label}
		target="_blank"
		rel="noopener noreferrer"
		data-testid={testid}
	>
		{@render children()}
	</a>
	<!-- eslint-enable svelte/no-navigation-without-resolve -->
{:else}
	<span
		class="{classes} pending"
		title={label ? `${label}: ${soon}` : undefined}
		data-testid={testid}
	>
		{@render children()}
		{#if label}
			<span class="visually-hidden">{label}, {soon}</span>
		{:else}
			<small>{soon}</small>
		{/if}
	</span>
{/if}
