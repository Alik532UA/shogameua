<script lang="ts">
	import type { KnitMode } from '#lib/knit/startKnit.ts';

	interface Props {
		mode: KnitMode;
		onSelect: (mode: KnitMode) => void;
		labels: { title: string; items: readonly string[] };
	}

	let { mode, onSelect, labels }: Props = $props();
	const modes: readonly KnitMode[] = [0, 1, 2, 3];

	function onKeydown(event: KeyboardEvent): void {
		const target = event.target as HTMLElement | null;
		if (
			target &&
			(target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
		) {
			return;
		}
		if (event.metaKey || event.ctrlKey || event.altKey) return;
		if (event.key === '0' || event.key === '1' || event.key === '2' || event.key === '3') {
			onSelect(Number(event.key) as KnitMode);
		}
	}
</script>

<svelte:window onkeydown={onKeydown} />

<aside class="bg-debug" aria-label={labels.title} data-testid="bg-debug">
	<div class="bg-debug-buttons">
		{#each modes as id (id)}
			<button
				type="button"
				class="bg-debug-btn"
				class:active={mode === id}
				aria-pressed={mode === id}
				title="{id}: {labels.items[id]}"
				data-testid="bg-mode-{id}"
				onclick={() => onSelect(id)}
			>
				{id}
			</button>
		{/each}
	</div>
	<span class="bg-debug-label">{labels.items[mode]}</span>
</aside>

<style>
	.bg-debug {
		position: fixed;
		top: 0.8rem;
		left: 1rem;
		z-index: 20;
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.3rem 0.65rem 0.3rem 0.35rem;
		border: 2px dashed rgb(250 204 61 / 65%);
		border-radius: 999px;
		background: rgb(7 22 48 / 82%);
		color: var(--cream);
		font-size: 0.78rem;
		font-weight: 800;
		backdrop-filter: blur(8px);
		box-shadow: 0 4px 14px rgb(0 10 28 / 45%);
	}

	.bg-debug-buttons {
		display: inline-flex;
		gap: 0.35rem;
	}

	.bg-debug-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 1.7rem;
		height: 1.7rem;
		padding: 0;
		border: 1.5px solid rgb(244 239 224 / 35%);
		border-radius: 50%;
		background: rgb(255 255 255 / 8%);
		color: var(--cream);
		font: inherit;
		font-weight: 900;
		cursor: pointer;
		transition:
			background 120ms,
			color 120ms,
			transform 120ms;
	}

	.bg-debug-btn:hover {
		background: rgb(250 204 61 / 24%);
	}

	.bg-debug-btn:focus-visible {
		outline: 2px solid var(--gold);
		outline-offset: 2px;
	}

	.bg-debug-btn.active {
		border-color: var(--gold);
		background: var(--gold);
		color: var(--ink);
	}

	.bg-debug-label {
		white-space: nowrap;
		text-shadow: none;
	}

	@media (max-width: 56rem) {
		.bg-debug {
			top: 3.45rem;
			left: 0.5rem;
			padding: 0.22rem;
			gap: 0;
		}

		.bg-debug-btn {
			width: 1.55rem;
			height: 1.55rem;
			font-size: 0.72rem;
		}

		.bg-debug-label {
			display: none;
		}
	}

	@media (max-height: 34rem) {
		.bg-debug {
			top: 2.85rem;
			left: 0.5rem;
		}
	}
</style>
