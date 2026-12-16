<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		/** Зовнішня адреса; порожня — кнопка неактивна з позначкою «скоро». */
		url: string;
		soon: string;
		variant?: 'primary' | 'secondary' | 'chip';
		testid: string;
		children: Snippet;
	}

	let { url, soon, variant = 'secondary', testid, children }: Props = $props();
</script>

{#if url}
	<!-- Усі зовнішні посилання сайту проходять тут, тому виняток для resolve() один. -->
	<!-- eslint-disable svelte/no-navigation-without-resolve -->
	<a
		class="btn {variant}"
		href={url}
		target="_blank"
		rel="noopener noreferrer"
		data-testid={testid}
	>
		{@render children()}
	</a>
	<!-- eslint-enable svelte/no-navigation-without-resolve -->
{:else}
	<span class="btn {variant} pending" aria-disabled="true" data-testid={testid}>
		{@render children()}
		<small>{soon}</small>
	</span>
{/if}
