/**
 * «Співпраця»: вкладка, сторінка й запис у sitemap. `true` — повернути.
 * Поки `false`, адреса /contact переводить на головну.
 */
export const cooperationEnabled: boolean = false;

/** Вкладки сайту в тому порядку, в якому вони висять угорі. */
export const pages = [
	{ id: 'game', route: '/[[lang=lang]]' },
	{ id: 'shots', route: '/[[lang=lang]]/shots' },
	{ id: 'plans', route: '/[[lang=lang]]/plans' },
	{ id: 'support', route: '/[[lang=lang]]/support' },
	{ id: 'contact', route: '/[[lang=lang]]/contact' }
] as const;

/** Вкладки, які зараз видно. */
export const visiblePages = pages.filter((item) => item.id !== 'contact' || cooperationEnabled);

export type PageRoute = (typeof pages)[number]['route'];
