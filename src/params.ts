import { defineParams } from '@sveltejs/kit/params';

/** Необов'язковий сегмент мови: лише `/en`; українська живе на голому шляху. */
export const params = defineParams({
	lang: (param) => (param === 'en' ? param : undefined)
});
