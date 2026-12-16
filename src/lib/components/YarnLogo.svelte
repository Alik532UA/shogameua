<script lang="ts">
	import { layoutWord, shadowSprite, strandSprite, type Strand } from '#lib/yarn/braid.ts';

	interface Props {
		word: string;
		/** Найбільша висота на екрані, CSS. */
		maxHeight?: string;
	}

	let { word, maxHeight = '30vh' }: Props = $props();

	let canvas: HTMLCanvasElement;

	$effect(() => {
		const context = canvas.getContext('2d');
		if (!context) return;
		const { strands, width, height } = layoutWord(word);
		canvas.style.aspectRatio = `${width} / ${height}`;
		canvas.style.width = `min(100%, calc(${maxHeight} * ${(width / height).toFixed(3)}))`;

		const sprites: Record<string, HTMLCanvasElement> = {};
		for (const strand of strands) sprites[strand.color] ??= strandSprite(strand.color);
		const shadow = shadowSprite();
		const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		const pointer = { x: -999, y: -999 };
		let scale = 1;
		let frame = 0;

		function stamp(image: HTMLCanvasElement, strand: Strand, dx: number, dy: number, grow: number) {
			if (!context) return;
			const length = strand.size * 0.82 * grow;
			const thick = strand.size * 0.47 * grow;
			context.save();
			context.translate(strand.x + strand.ox + dx, strand.y + strand.oy + dy);
			context.rotate(strand.angle);
			context.drawImage(image, -length / 2, -thick / 2, length, thick);
			context.restore();
		}

		function draw(): void {
			frame = 0;
			if (!context) return;
			let moving = false;
			const lifts = strands.map((strand) => {
				const dx = strand.x - pointer.x;
				const dy = strand.y - pointer.y;
				const distance = Math.hypot(dx, dy) || 1;
				const force = Math.max(0, 1 - distance / 40) ** 2;
				strand.vx = (strand.vx + ((dx / distance) * force * 5.5 - strand.ox) * 0.16) * 0.74;
				strand.vy = (strand.vy + ((dy / distance) * force * 5.5 - strand.oy) * 0.16) * 0.74;
				strand.ox += strand.vx;
				strand.oy += strand.vy;
				if (Math.abs(strand.vx) + Math.abs(strand.vy) > 0.02) moving = true;
				return force;
			});

			context.setTransform(scale, 0, 0, scale, 0, 0);
			context.clearRect(0, 0, width, height);
			strands.forEach((strand, i) => stamp(shadow, strand, 2, 4 + (lifts[i] ?? 0) * 6, 1.45));
			strands.forEach((strand, i) => {
				const sprite = sprites[strand.color];
				if (sprite) stamp(sprite, strand, 0, 0, 1 + (lifts[i] ?? 0) * 0.34);
			});
			if (moving) schedule();
		}

		function schedule(): void {
			if (!frame) frame = requestAnimationFrame(draw);
		}

		const observer = new ResizeObserver(() => {
			const ratio = window.devicePixelRatio || 1;
			canvas.width = Math.round(canvas.clientWidth * ratio);
			canvas.height = Math.round((canvas.clientWidth * ratio * height) / width);
			scale = canvas.width / width;
			schedule();
		});
		observer.observe(canvas);

		const controller = new AbortController();
		if (!still) {
			window.addEventListener(
				'pointermove',
				(event) => {
					const box = canvas.getBoundingClientRect();
					pointer.x = ((event.clientX - box.left) / box.width) * width;
					pointer.y = ((event.clientY - box.top) / box.height) * height;
					schedule();
				},
				{ signal: controller.signal }
			);
		}

		return () => {
			controller.abort();
			observer.disconnect();
			cancelAnimationFrame(frame);
		};
	});
</script>

<canvas class="yarn-logo" bind:this={canvas} aria-hidden="true"></canvas>
