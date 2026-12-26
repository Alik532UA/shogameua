<script lang="ts">
	import IconBook from '@tabler/icons-svelte/icons/book';
	import IconBuildingCastle from '@tabler/icons-svelte/icons/building-castle';
	import IconBus from '@tabler/icons-svelte/icons/bus';
	import IconCarGarage from '@tabler/icons-svelte/icons/car-garage';
	import IconChevronLeft from '@tabler/icons-svelte/icons/chevron-left';
	import IconChevronRight from '@tabler/icons-svelte/icons/chevron-right';
	import IconCircleCheck from '@tabler/icons-svelte/icons/circle-check';
	import IconCircleDashed from '@tabler/icons-svelte/icons/circle-dashed';
	import IconCloudSnow from '@tabler/icons-svelte/icons/cloud-snow';
	import IconDeviceMobile from '@tabler/icons-svelte/icons/device-mobile';
	import IconDroplet from '@tabler/icons-svelte/icons/droplet';
	import IconFlag from '@tabler/icons-svelte/icons/flag';
	import IconFlag3 from '@tabler/icons-svelte/icons/flag-3';
	import IconGauge from '@tabler/icons-svelte/icons/gauge';
	import IconMap from '@tabler/icons-svelte/icons/map';
	import IconMap2 from '@tabler/icons-svelte/icons/map-2';
	import IconMessageCircle from '@tabler/icons-svelte/icons/message-circle';
	import IconTool from '@tabler/icons-svelte/icons/tool';
	import IconSpeakerphone from '@tabler/icons-svelte/icons/speakerphone';
	import IconSteeringWheel from '@tabler/icons-svelte/icons/steering-wheel';
	import IconTrafficLights from '@tabler/icons-svelte/icons/traffic-lights';
	import IconTrophy from '@tabler/icons-svelte/icons/trophy';
	import IconUsersGroup from '@tabler/icons-svelte/icons/users-group';
	import IconWorld from '@tabler/icons-svelte/icons/world';
	import IconWorldWww from '@tabler/icons-svelte/icons/world-www';
	import { plans, planStatuses, type PlanId, type PlanStatus } from '#lib/config/plans.ts';
	import type { Dictionary } from '#lib/i18n/index.ts';

	interface Props {
		text: Dictionary['plans'];
		previous: string;
		next: string;
	}

	let { text, previous, next }: Props = $props();

	const icons: Record<PlanId, typeof IconMap> = {
		osm: IconMap,
		landmarks: IconBuildingCastle,
		seasons: IconCloudSnow,
		people: IconMessageCircle,
		quests: IconTrophy,
		water: IconDroplet,
		gangs: IconFlag3,
		transport: IconBus,
		rules: IconTrafficLights,
		garage: IconCarGarage,
		karting: IconSteeringWheel,
		online: IconUsersGroup,
		controls: IconDeviceMobile,
		web: IconWorld,
		site: IconWorldWww,
		speed: IconGauge,
		videos: IconSpeakerphone,
		story: IconBook,
		districts: IconMap2,
		races: IconFlag
	};
	const marks: Record<PlanStatus, typeof IconMap> = {
		done: IconCircleCheck,
		doing: IconTool,
		planned: IconCircleDashed
	};

	let active = $state<PlanStatus>('done');
	let turned = $state(0);
	let deck = $state<HTMLElement>();
	let width = $state(0);
	let height = $state(0);

	/* На вузькому чи низькому екрані видно один стан, і його картки гортаються: сторінка не прокручується. */
	const columns = $derived(width >= 560 ? 2 : 1);
	const perPage = $derived.by(() => {
		if (!deck || height === 0) return plans[active].length;
		const style = getComputedStyle(deck);
		const row = parseFloat(style.getPropertyValue('--row'));
		const gap = parseFloat(style.getPropertyValue('--gap'));
		return Math.max(1, Math.floor((height + gap) / (row + gap))) * columns;
	});
	const pageCount = $derived(Math.max(1, Math.ceil(plans[active].length / perPage)));
	const current = $derived(Math.min(turned, pageCount - 1));

	function show(status: PlanStatus): void {
		active = status;
		turned = 0;
	}

	function turn(delta: number): void {
		turned = (current + delta + pageCount) % pageCount;
	}

	function keys(event: KeyboardEvent): void {
		if (pageCount <= 1 || event.metaKey || event.ctrlKey || event.altKey) return;
		const target = event.target as HTMLElement | null;
		if (
			target &&
			(target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
		) {
			return;
		}
		if (event.key === 'ArrowLeft') turn(-1);
		if (event.key === 'ArrowRight') turn(1);
	}
</script>

<svelte:window onkeydown={keys} />

<div class="board">
	<div class="switch" role="group" aria-label={text.filter}>
		{#each planStatuses as status (status)}
			{@const Mark = marks[status]}
			<button
				type="button"
				class="btn patch"
				class:gold={status === active}
				aria-pressed={status === active}
				onclick={() => show(status)}
				data-testid="plans-show-{status}"
			>
				<Mark size={18} aria-hidden="true" />
				<span>{text.status[status]}</span>
				<span class="count">{plans[status].length}</span>
			</button>
		{/each}
	</div>

	<div
		class="deck"
		class:two={columns === 2}
		bind:this={deck}
		bind:clientWidth={width}
		bind:clientHeight={height}
	>
		{#each planStatuses as status (status)}
			{@const Mark = marks[status]}
			<section
				class="column {status}"
				class:active={status === active}
				data-testid="plans-{status}"
			>
				<h2 class="patch" class:gold={status === 'doing'}>
					<Mark size={20} aria-hidden="true" />
					{text.status[status]}
					<span class="count">{plans[status].length}</span>
				</h2>
				<ul>
					{#each plans[status] as id, index (id)}
						{@const Icon = icons[id]}
						<li class="card" class:off={Math.floor(index / perPage) !== current}>
							<span class="badge"><Icon size={18} aria-hidden="true" /></span>
							<span>{text.items[id]}</span>
						</li>
					{/each}
				</ul>
			</section>
		{/each}
	</div>

	<div class="turn" class:single={pageCount === 1}>
		<button type="button" class="btn patch round" aria-label={previous} onclick={() => turn(-1)}>
			<IconChevronLeft size={22} aria-hidden="true" />
		</button>
		<span aria-live="polite">{current + 1} / {pageCount}</span>
		<button type="button" class="btn patch round" aria-label={next} onclick={() => turn(1)}>
			<IconChevronRight size={22} aria-hidden="true" />
		</button>
	</div>
</div>
