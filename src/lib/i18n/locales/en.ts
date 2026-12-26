import type { Dictionary } from './uk';

export const en: Dictionary = {
	siteName: 'SHO',
	title: 'SHO: an open-world game set in Odesa',
	description:
		'An indie open-world game where all of Odesa, Ukraine, is knitted from yarn. Four seasons, talking passers-by, water fights instead of weapons.',
	nav: {
		game: 'Game',
		shots: 'Shots',
		plans: 'Roadmap',
		support: 'Support',
		contact: 'Partnership'
	},
	skipToContent: 'Skip to content',
	pager: { previous: 'Previous', next: 'Next' },
	switchLanguage: { label: 'UA', aria: 'Переключити на українську' },
	soon: 'soon',
	home: {
		play: 'Play'
	},
	shots: {
		title: 'Screenshots',
		items: {
			street: 'Over 11,000 buildings from OpenStreetMap data, with current street names.',
			opera: 'The Opera House in autumn: a square with a fountain and the streets around.',
			council: 'The City Council in spring: the game has four seasons, rain and snow.',
			kirkha: 'The Kirkha church at sunset: house windows light up in the evenings.',
			aerial: 'The whole centre is open, from Derybasivska to Prymorskyi Boulevard.'
		}
	},
	support: {
		title: 'Fund the development',
		text: 'I build SHO on my own. If the game covers my expenses, I will work on it full time, and new streets, features and phone support will arrive faster.',
		jar: 'Monobank jar',
		baza: 'Monthly: monobank Baza',
		qr: 'Or scan with your phone',
		qrAlt: 'QR code for the monobank jar',
		shareText: 'Or just send it to one friend: they may be the one who helps the game.',
		share: 'Share',
		copied: 'Link copied'
	},
	contact: {
		title: 'Partnership',
		text: 'In-game advertising, a sole sponsor or a patron. Ideas and bugs are welcome too.',
		writeMe: 'Write wherever suits you:',
		limits:
			'In every option we do not advertise casinos and gambling, adult goods, medicines, alcohol, tobacco, political parties and the like.',
		options: {
			ads: {
				title: 'Advertising',
				text: 'Your sign or object on the in-game city map. A contract for 1–3 months (say, 2), renewable. Once a sole sponsor appears, the contract cannot be renewed any further.'
			},
			sponsor: {
				title: 'Sole sponsor',
				text: 'All advertising in the game is yours alone. The exclusivity starts at payment, but partners who have already signed get their services until their contract ends (usually 1–3 months).'
			},
			patron: {
				title: 'Patron',
				text: 'No advertising in the game at all. You cover the costs of the game as a charitable gift, and the author gets time to keep developing it.'
			}
		}
	},
	plans: {
		title: 'Roadmap',
		lead: 'What is done, what is in progress and what comes next.',
		status: { done: 'Done', doing: 'In progress', planned: 'Planned' },
		filter: 'Show by status',
		items: {
			osm: 'Open city from OpenStreetMap data',
			landmarks: 'Landmarks you can walk into',
			seasons: 'Seasons and weather',
			people: 'Voiced passers-by, chats and errands',
			quests: 'A tutorial cat and district tasks',
			water: 'Water fights instead of weapons',
			gangs: 'Gangs and bollard turf',
			transport: 'Cars, marshrutkas, scooters, trams',
			rules: 'Traffic lights and road rules for drivers',
			garage: 'Car dealership, garage and tuning',
			karting: 'Underground karting',
			online: 'Online walks with friends',
			controls: 'Touch controls and gamepad',
			web: 'Web version on itch.io',
			site: 'Game website and social pages',
			speed: 'Performance in the browser',
			videos: 'Videos and posts on social media',
			story: 'A storyline',
			districts: 'New Odesa districts',
			races: 'Online races with friends'
		}
	},
	footer: {
		follow: 'Follow the project'
	},
	bgDebug: {
		title: 'Background switcher (debug)',
		items: ['Current', 'Knit map', 'Blue ropes', 'Night tapestry']
	},
	notFound: { title: 'Page not found', home: 'Back to home' }
};
