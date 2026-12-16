/** Знаки у вигляді осей шнурів. Висота кожного — 100 умовних одиниць. */
export interface Glyph {
	width: number;
	/** Товщина шнура. */
	cord: number;
	paths: string[];
}

const O: Glyph = {
	width: 78,
	cord: 21,
	paths: ['M39 12C62 12 66 31 66 50S62 88 39 88S12 69 12 50S16 12 39 12Z']
};

export const glyphs: Record<string, Glyph> = {
	S: {
		width: 74,
		cord: 21,
		paths: [
			'M63 22C56 12 46 11 37 11C22 11 14 19 14 30C14 43 27 46 40 50C54 54 63 59 63 71C63 83 53 89 39 89C27 89 18 86 12 78'
		]
	},
	H: { width: 76, cord: 21, paths: ['M13 10V90', 'M63 10V90', 'M17 50H59'] },
	O,
	Ш: { width: 94, cord: 19, paths: ['M11 10V88', 'M47 10V80', 'M83 10V88', 'M11 89H83'] },
	О: O,
	'⚓': {
		width: 100,
		cord: 12.5,
		paths: [
			'M50 7C56 7 60 11 60 17S56 27 50 27S40 23 40 17S44 7 50 7Z',
			'M50 28V89',
			'M29 41H71',
			'M13 63C16 81 31 91 50 91S84 81 87 63',
			'M7 73L13 61L25 67',
			'M75 67L87 61L93 73'
		]
	}
};
