/** Вкладки сайту в тому порядку, в якому вони висять угорі. */
export const pages = [
	{ id: 'game', route: '/[[lang=lang]]' },
	{ id: 'shots', route: '/[[lang=lang]]/shots' },
	{ id: 'plans', route: '/[[lang=lang]]/plans' },
	{ id: 'support', route: '/[[lang=lang]]/support' },
	{ id: 'contact', route: '/[[lang=lang]]/contact' }
] as const;

export type PageRoute = (typeof pages)[number]['route'];
