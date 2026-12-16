<script lang="ts">
	import { onMount } from 'svelte';
	import { startThread } from '#lib/cursor/startThread.ts';

	let canvas: HTMLCanvasElement;

	onMount(() => startThread(canvas));
</script>

<canvas class="thread" bind:this={canvas} aria-hidden="true"></canvas>
