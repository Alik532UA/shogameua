<script lang="ts">
	import { onMount } from 'svelte';
	import { asset } from '$app/paths';
	import { startKnit, type KnitHandle, type KnitTheme } from '#lib/knit/startKnit.ts';

	let { theme = 'dark' }: { theme?: KnitTheme } = $props();
	let canvas: HTMLCanvasElement;
	let handle: KnitHandle | null = null;

	onMount(() => {
		handle = startKnit(
			canvas,
			() => document.querySelector('.footer')?.getBoundingClientRect().height ?? 90,
			theme,
			asset('images/odesa-land.png'),
			asset('images/odesa-roads.png')
		);
		return () => {
			handle?.destroy();
			handle = null;
		};
	});

	$effect(() => {
		handle?.setTheme(theme);
	});
</script>

<canvas class="knit" bind:this={canvas} aria-hidden="true"></canvas>
<span class="osm-credit">© OpenStreetMap contributors</span>

<style>
	.osm-credit {
		position: fixed;
		right: 0.65rem;
		bottom: 0.45rem;
		z-index: 2;
		color: var(--credit-color);
		font-size: 0.68rem;
		font-weight: 700;
		text-shadow: var(--credit-shadow);
		pointer-events: none;
	}
</style>
