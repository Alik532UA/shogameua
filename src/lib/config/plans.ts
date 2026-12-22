/**
 * Пункти планів за станом, у порядку показу.
 * Ті самі ідентифікатори, порядок і значки має гра (RoadmapCatalog.gd): міняти разом.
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
		'rules',
		'garage',
		'karting',
		'editor',
		'online',
		'controls',
		'web',
		'site'
	],
	doing: ['speed', 'videos'],
	planned: ['story', 'districts', 'races', 'voting']
} as const;

export type PlanStatus = keyof typeof plans;

export type PlanId = (typeof plans)[PlanStatus][number];

export const planStatuses = Object.keys(plans) as PlanStatus[];
