<script lang="ts">
	import { onMount } from 'svelte';
	import { asset } from '$app/paths';
	import { startKnit, type KnitHandle, type KnitMode } from '#lib/knit/startKnit.ts';

	let { mode = 0 }: { mode?: KnitMode } = $props();
	let canvas: HTMLCanvasElement;
	let handle: KnitHandle | null = null;

	onMount(() => {
		handle = startKnit(
			canvas,
			() => document.querySelector('.footer')?.getBoundingClientRect().height ?? 90,
			mode,
			asset('images/odesa-land.png'),
			asset('images/odesa-roads.png')
		);
		return () => {
			handle?.destroy();
			handle = null;
		};
	});

	$effect(() => {
		handle?.setMode(mode);
	});
</script>

<canvas class="knit" bind:this={canvas} aria-hidden="true"></canvas>
{#if mode > 0}
	<span class="osm-credit">© OpenStreetMap contributors</span>
{/if}

<style>
	.osm-credit {
		position: fixed;
		right: 0.65rem;
		bottom: 0.45rem;
		z-index: 2;
		color: rgb(220 235 255 / 68%);
		font-size: 0.68rem;
		font-weight: 700;
		text-shadow: 0 1px 3px rgb(4 12 28 / 90%);
		pointer-events: none;
	}
</style>
