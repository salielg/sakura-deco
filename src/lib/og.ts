import { catalog } from './catalog';
// Written by scripts/build-og.mjs before every build: a short hash per share card.
// The glob keeps the app working (without ?v=) if the file does not exist yet.
const files = import.meta.glob('./og.generated.json', { eager: true, import: 'default' }) as Record<string, Record<string, string>>;
const manifest: Record<string, string> = Object.values(files)[0] ?? {};

export const absolute = (path: string) => `${catalog.siteUrl}${path}`;
// ?v=<hash> changes whenever the card's name, price, colours or photo change, so WhatsApp,
// Discord and Facebook fetch the new image instead of showing a cached old one.
export const ogImage = (id?: string) => {
	const key = id && manifest[id] ? id : 'default';
	return absolute(`/og/${key}.png${manifest[key] ? `?v=${manifest[key]}` : ''}`);
};
