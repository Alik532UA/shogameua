import type { Dictionary } from './uk';

export const en: Dictionary = {
	siteName: 'SHO',
	title: 'SHO: a knitted Odesa. An open-world game',
	description:
		'An indie open-world game where all of Odesa, Ukraine, is knitted from yarn. Four seasons, talking passers-by, water fights instead of weapons.',
	nav: { play: 'Play', support: 'Support', plans: 'Roadmap', contact: 'Contact' },
	switchLanguage: { label: 'UA', aria: 'Переключити на українську' },
	soon: 'soon',
	hero: {
		title: 'Odesa made of yarn',
		lead: 'An open city where you can run, drive and talk to people. Built by a solo developer.',
		play: 'Play',
		support: 'Support',
		note: 'For computers with a keyboard for now. Phone controls are on the roadmap.'
	},
	features: {
		title: 'What is in the game',
		items: [
			{
				title: 'A real Odesa',
				text: 'Over 11,000 buildings based on OpenStreetMap data, with current street names.'
			},
			{
				title: 'Four seasons',
				text: 'Spring, summer, autumn and winter, with rain, snow and hail.'
			},
			{
				title: 'People to talk to',
				text: 'Start a conversation and get an errand. Voices are in Ukrainian.'
			},
			{
				title: 'No weapons',
				text: 'Water fights, and dryness instead of health: got soaked, go warm up.'
			},
			{
				title: 'Traffic',
				text: 'Cars, marshrutka minibuses, scooters, trams, and drivers who give way to ambulances.'
			},
			{ title: 'Build it yourself', text: 'A built-in editor lets you rebuild any house.' }
		]
	},
	gallery: {
		title: 'Screenshots',
		alts: {
			opera: 'The Opera House in the game',
			stairs: 'The Potemkin Stairs in the game',
			aerial: 'City blocks of the centre from above'
		}
	},
	support: {
		title: 'Fund the development',
		text: 'I build SHO on my own. If the game covers my expenses, I will work on it full time, and new streets, features and phone support will arrive faster.',
		jar: 'One-off: monobank jar',
		baza: 'Monthly: monobank Baza',
		shareText: 'Or just send it to one friend: they may be the one who helps the game.',
		share: 'Share',
		copied: 'Link copied'
	},
	contact: {
		title: 'Contact the author',
		text: 'Ideas, bugs, partnership: write wherever suits you.'
	},
	plans: {
		title: 'Roadmap',
		lead: 'What is done, what is in progress and what comes next.',
		done: {
			title: 'Done',
			items: [
				'Open city from OpenStreetMap data',
				'Seasons and weather',
				'Passers-by, conversations and errands',
				'Cars, marshrutkas, scooters, trams',
				'Traffic rules for drivers',
				'Building editor'
			]
		},
		doing: {
			title: 'In progress',
			items: ['Web version on itch.io', 'Performance in the browser', 'Website and social media']
		},
		planned: {
			title: 'Next',
			items: ['Touch controls for phones', 'Quests and story', 'New districts of Odesa']
		}
	},
	footer: {
		rights: 'All rights reserved.',
		map: 'Map data ©',
		follow: 'Follow the project'
	},
	notFound: { title: 'Page not found', home: 'Back to home' }
};
