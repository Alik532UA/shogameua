import type { Dictionary } from './uk';

export const en: Dictionary = {
	siteName: 'SHO',
	title: 'SHO: an open-world game set in Odesa',
	description:
		'An indie open-world game where all of Odesa, Ukraine, is knitted from yarn. Four seasons, talking passers-by, water fights instead of weapons.',
	nav: { game: 'Game', shots: 'Shots', plans: 'Roadmap', support: 'Support', contact: 'Contact' },
	pager: { previous: 'Previous', next: 'Next' },
	switchLanguage: { label: 'UA', aria: 'Переключити на українську' },
	soon: 'soon',
	home: {
		lead: 'An open Odesa knitted from yarn: run, drive, talk to people. Made by a solo developer.',
		play: 'Play',
		note: 'For computers with a keyboard for now.'
	},
	shots: {
		title: 'Screenshots',
		items: {
			street: 'Over 11,000 buildings from OpenStreetMap data, with current street names.',
			opera: 'The Opera House. Marshrutka minibuses and passers-by you can talk to.',
			stairs: 'The Potemkin Stairs. Spring, summer, autumn and winter, rain and snow.',
			aerial: 'The whole centre is open, and you can rebuild houses in the editor.'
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
