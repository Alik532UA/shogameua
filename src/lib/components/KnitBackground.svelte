<script lang="ts">
	import { onMount } from 'svelte';
	import { startKnit } from '#lib/knit/startKnit.ts';

	let canvas: HTMLCanvasElement;

	onMount(() =>
		startKnit(canvas, () => document.querySelector('.footer')?.getBoundingClientRect().height ?? 90)
	);
</script>

<canvas class="knit" bind:this={canvas} aria-hidden="true"></canvas>
