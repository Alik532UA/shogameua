const telegram = 'https://t.me/shogameua';

/**
 * Усі зовнішні посилання сайту, одним місцем.
 * Порожній рядок означає «ще не створено»: кнопка показується неактивною з позначкою «скоро».
 */
export const links = {
	/** Сторінка гри в Steam. Доки порожньо, головна кнопка веде на `news`. */
	steam: '',
	/** Де стежити за новинами гри. */
	news: telegram,
	/** Банка monobank: у ній можна налаштувати і разовий, і регулярний внесок. */
	jar: 'https://send.monobank.ua/jar/AfVcLzvoN3',
	/** «База» monobank: щомісячна підписка. */
	baza: ''
};

export type SocialId =
	| 'youtube'
	| 'tiktok'
	| 'instagram'
	| 'threads'
	| 'telegram'
	| 'facebook'
	| 'x'
	| 'linkedin'
	| 'reddit';

/** Нік проєкту всюди: shogameua. Адресу вписати після реєстрації сторінки. */
export const socials: { id: SocialId; label: string; url: string }[] = [
	{ id: 'youtube', label: 'YouTube', url: 'https://www.youtube.com/@shogameua' },
	{ id: 'tiktok', label: 'TikTok', url: 'https://www.tiktok.com/@shogameua' },
	{ id: 'instagram', label: 'Instagram', url: 'https://www.instagram.com/shogameua/' },
	{ id: 'threads', label: 'Threads', url: 'https://www.threads.com/@shogameua' },
	{ id: 'telegram', label: 'Telegram', url: telegram },
	{
		id: 'facebook',
		label: 'Facebook',
		url: 'https://www.facebook.com/shogameua/'
	},
	{ id: 'x', label: 'X', url: 'https://x.com/shogameua' },
	{ id: 'linkedin', label: 'LinkedIn', url: 'https://www.linkedin.com/company/shogameua' },
	{ id: 'reddit', label: 'Reddit', url: '' }
];

const phone = '380937251208';

export type ContactId = 'telegram' | 'viber' | 'whatsapp' | 'linkedin';

/** Способи зв'язку з автором (ті самі, що в DigitalWorkshop). */
export const contacts: { id: ContactId; label: string; url: string }[] = [
	{ id: 'telegram', label: 'Telegram', url: 'https://t.me/alik532' },
	{ id: 'viber', label: 'Viber', url: `viber://chat?number=%2B${phone}` },
	{ id: 'whatsapp', label: 'WhatsApp', url: `https://wa.me/${phone}` },
	{ id: 'linkedin', label: 'LinkedIn', url: 'https://linkedin.com/in/alik-qa-engineer' }
];
