<script lang="ts">
	import type { Snippet } from 'svelte';
	import IconChevronLeft from '@tabler/icons-svelte/icons/chevron-left';
	import IconChevronRight from '@tabler/icons-svelte/icons/chevron-right';

	interface Props {
		count: number;
		previous: string;
		next: string;
		/** На широкому екрані показати всі екранчики поруч, без стрілок. */
		spreadOnWide?: boolean;
		/** На високому екрані показати всі екранчики один під одним, без стрілок. */
		stackWhenTall?: boolean;
		screen: Snippet<[number]>;
	}

	let {
		count,
		previous,
		next,
		spreadOnWide = false,
		stackWhenTall = false,
		screen
	}: Props = $props();

	let index = $state(0);

	function step(delta: number): void {
		index = (index + delta + count) % count;
	}

	function keys(event: KeyboardEvent): void {
		// Alt+← — це «назад» у браузері, а не попередній кадр.
		if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
		if (event.key === 'ArrowLeft') step(-1);
		if (event.key === 'ArrowRight') step(1);
	}
</script>

<svelte:window onkeydown={keys} />

<div class="pager" class:spread={spreadOnWide} class:stack={stackWhenTall}>
	<div class="screens">
		{#each { length: count }, i (i)}
			<div class="screen" class:active={i === index}>
				{@render screen(i)}
			</div>
		{/each}
	</div>
	<div class="controls">
		<button type="button" class="btn patch round" aria-label={previous} onclick={() => step(-1)}>
			<IconChevronLeft size={24} aria-hidden="true" />
		</button>
		<span aria-live="polite">{index + 1} / {count}</span>
		<button type="button" class="btn patch round" aria-label={next} onclick={() => step(1)}>
			<IconChevronRight size={24} aria-hidden="true" />
		</button>
	</div>
</div>
