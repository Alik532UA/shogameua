/**
 * Пункти планів за станом, у порядку показу.
 * Ті самі ідентифікатори, порядок і значки має гра (RoadmapCatalog.gd): міняти разом.
 * Виняток: пункт `web` є лише в грі.
 */
export const plans = {
	done: [
		'osm',
		'landmarks',
		'seasons',
		'people',
		'quests',
		'water',
		'gangs',
		'transport',
		'garage',
		'karting',
		'online',
		'controls',
		'site'
	],
	doing: ['rules', 'speed', 'videos'],
	planned: ['story', 'districts', 'races']
} as const;

export type PlanStatus = keyof typeof plans;

export type PlanId = (typeof plans)[PlanStatus][number];

export const planStatuses = Object.keys(plans) as PlanStatus[];
