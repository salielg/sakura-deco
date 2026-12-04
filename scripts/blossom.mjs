// The Sakura Déco blossom mark. One shape, five petals, a blush centre.
// Shared by the favicon generator and the share-card builder so they always match.
export const GOLD = '#a3834a';
export const BLUSH = '#ecc6ca';
export const GREIGE = '#e6dfd3';

const PETAL = 'M0-4C-8-10-9-21-4.2-25.6 -2.2-27.4-.9-26.4 0-24.6 .9-26.4 2.2-27.4 4.2-25.6 9-21 8-10 0-4Z';

// Draws the blossom centred on (cx, cy). `size` is the diameter of the flower in px.
export function blossom(cx, cy, size, gold = GOLD, blush = BLUSH) {
	const k = size / 56; // the petals reach about 28 units from the centre
	const petals = [0, 72, 144, 216, 288].map((a) => `<path d="${PETAL}" transform="rotate(${a})"/>`).join('');
	return `<g transform="translate(${cx} ${cy}) scale(${k})"><g fill="${gold}">${petals}<circle r="4.2" fill="${blush}"/></g></g>`;
}
