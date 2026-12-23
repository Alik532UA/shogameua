<script lang="ts">
	import IconChevronLeft from '@tabler/icons-svelte/icons/chevron-left';
	import IconChevronRight from '@tabler/icons-svelte/icons/chevron-right';

	interface Slide {
		id: string;
		file: string;
		caption: string;
	}

	interface Props {
		slides: readonly Slide[];
		label: string;
		previous: string;
		next: string;
	}

	let { slides, label, previous, next }: Props = $props();

	let index = $state(0);

	/** Найменший зсув колеса, який ще вважаємо рухом, а не тремтінням тачпада. */
	const WHEEL_MIN = 4;
	/** Стільки пікселів прокрутки тачпада гортають один кадр. */
	const WHEEL_STEP = 100;
	/** Окрема подія з таким зсувом — клацання колеса миші: рівно один кадр. */
	const WHEEL_NOTCH = 50;
	/** Частіші за це події — суцільний потік, їх рахуємо за пройденою відстанню. */
	const WHEEL_STREAM = 35;
	/** Пауза, після якої це вже новий жест. */
	const WHEEL_PAUSE = 200;
	const SWIPE_MIN = 40;
	/** Неквапна анімація для одного кадру і коротка, коли гортають підряд. */
	const SLOW_MS = 900;
	const QUICK_MS = 280;
	const BURST_MS = 450;

	let speed = $state(SLOW_MS);
	let lastStep = -Infinity;
	let lastWheel = -Infinity;
	let travel = 0;
	let start: { x: number; y: number } | null = null;

	function step(delta: number): void {
		const now = performance.now();
		speed = now - lastStep < BURST_MS ? QUICK_MS : SLOW_MS;
		lastStep = now;
		index = (((index + delta) % slides.length) + slides.length) % slides.length;
	}

	/** Найкоротша відстань від поточного кадру по колу: -2…2 для пʼяти кадрів. */
	function offset(i: number): number {
		const half = Math.floor(slides.length / 2);
		return ((i - index + slides.length + half) % slides.length) - half;
	}

	function wheel(event: WheelEvent): void {
		if (event.ctrlKey) return;
		event.preventDefault();
		const raw = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
		// Firefox віддає рядки, а не пікселі.
		const delta = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? raw * 40 : raw;
		if (Math.abs(delta) < WHEEL_MIN) return;
		const gap = event.timeStamp - lastWheel;
		lastWheel = event.timeStamp;
		const direction = Math.sign(delta);
		// Жодної паузи між кадрами: скільки накрутили, стільки й перегорнулося.
		if (gap > WHEEL_PAUSE || (gap > WHEEL_STREAM && Math.abs(delta) >= WHEEL_NOTCH)) {
			travel = 0;
			// Браузер може злити кілька швидких клацань в одну подію: жодне не губимо.
			step(direction * Math.max(1, Math.round(Math.abs(delta) / WHEEL_STEP)));
			return;
		}
		if (direction !== Math.sign(travel)) travel = 0;
		travel += delta;
		const frames = Math.trunc(travel / WHEEL_STEP);
		if (frames !== 0) {
			travel -= frames * WHEEL_STEP;
			step(frames);
		}
	}

	function press(event: PointerEvent): void {
		if (event.button === 0) start = { x: event.clientX, y: event.clientY };
	}

	function release(event: PointerEvent): void {
		if (!start) return;
		const dx = event.clientX - start.x;
		const dy = event.clientY - start.y;
		start = null;
		if (Math.abs(dx) >= SWIPE_MIN && Math.abs(dx) > Math.abs(dy)) {
			step(dx < 0 ? 1 : -1);
			return;
		}
		// Клік по сусідньому кадру гортає до нього.
		const side = event.target instanceof HTMLImageElement ? event.target.dataset.offset : '';
		if (side === '-1' || side === '1') step(Number(side));
	}

	function keys(event: KeyboardEvent): void {
		// Alt+← — це «назад» у браузері, а не попередній кадр.
		if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
		if (event.key === 'ArrowLeft') step(-1);
		if (event.key === 'ArrowRight') step(1);
	}
</script>

<svelte:window onkeydown={keys} />

<div class="carousel">
	<figure>
		<div
			class="stage"
			role="group"
			aria-label={label}
			style:--move="{speed}ms"
			onwheel={wheel}
			onpointerdown={press}
			onpointerup={release}
			onpointercancel={() => (start = null)}
		>
			{#each slides as slide, i (slide.id)}
				<img
					src={slide.file}
					alt=""
					width="1920"
					height="1080"
					draggable="false"
					data-offset={offset(i)}
				/>
			{/each}
		</div>
		<figcaption aria-live="polite">
			{#each slides as slide, i (slide.id)}
				<span class:active={i === index}>{slide.caption}</span>
			{/each}
		</figcaption>
	</figure>
	<div class="controls">
		<button type="button" class="btn patch round" aria-label={previous} onclick={() => step(-1)}>
			<IconChevronLeft size={24} aria-hidden="true" />
		</button>
		<span>{index + 1} / {slides.length}</span>
		<button type="button" class="btn patch round" aria-label={next} onclick={() => step(1)}>
			<IconChevronRight size={24} aria-hidden="true" />
		</button>
	</div>
</div>

<style>
	.carousel {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.8rem;
		width: 100%;
		min-height: 0;
	}

	figure {
		width: 100%;
		margin: 0;
	}

	/* Усі кадри лежать в одній клітинці й розʼїжджаються від середини. */
	.stage {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		justify-items: center;
		width: 100%;
		/* Поля під рамку й тінь, повернуті відʼємним відступом: висоту сцена не додає. */
		padding-block: 1rem 2rem;
		margin-block: -1rem -2rem;
		overflow-x: clip;
		mask-image: linear-gradient(90deg, transparent, #000 7%, #000 93%, transparent);
		/* Горизонтальний рух пальцем забирає карусель, масштабування лишається. */
		touch-action: pan-y pinch-zoom;
		user-select: none;
	}

	.stage img {
		grid-area: 1 / 1;
		max-width: 84%;
		opacity: 0;
		translate: 0;
		scale: 0.6;
		filter: brightness(0.5);
		transition:
			translate var(--move) cubic-bezier(0.22, 0.7, 0.2, 1),
			scale var(--move) cubic-bezier(0.22, 0.7, 0.2, 1),
			opacity var(--move) ease,
			filter var(--move) ease;
	}

	.stage img[data-offset='0'] {
		z-index: 2;
		opacity: 1;
		scale: 1;
		filter: none;
	}

	.stage img[data-offset='-1'],
	.stage img[data-offset='1'] {
		z-index: 1;
		opacity: 0.75;
		scale: 0.78;
		cursor: pointer;
	}

	.stage img[data-offset='-1'] {
		translate: -62%;
	}

	.stage img[data-offset='1'] {
		translate: 62%;
	}

	/* Далекі кадри невидимі, тож перехід з краю на край не мигтить. */
	.stage img[data-offset='-2'] {
		translate: -100%;
	}

	.stage img[data-offset='2'] {
		translate: 100%;
	}

	/* Підписи теж один на одному: висота не стрибає між кадрами. */
	figcaption {
		display: grid;
		justify-items: center;
	}

	figcaption span {
		grid-area: 1 / 1;
		visibility: hidden;
		opacity: 0;
		translate: 0 0.4rem;
		transition:
			opacity 350ms ease,
			translate 350ms ease,
			visibility 0s 350ms;
	}

	figcaption span.active {
		visibility: visible;
		opacity: 1;
		translate: 0;
		transition:
			opacity 600ms ease 300ms,
			translate 600ms ease 300ms,
			visibility 0s;
	}

	@media (prefers-reduced-motion: reduce) {
		.stage img,
		figcaption span,
		figcaption span.active {
			transition: none;
		}
	}
</style>
