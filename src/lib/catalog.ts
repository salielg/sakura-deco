import { parse } from 'yaml';
import type { Catalog, Product } from './types';

// Content lives in src/content (edited from /admin or by hand). One YAML file per product.
const siteFile = import.meta.glob('/src/content/site.yaml', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const productFiles = import.meta.glob('/src/content/products/*.yaml', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

const site = parse(Object.values(siteFile)[0]);
const products: Product[] = Object.entries(productFiles)
	.map(([path, raw]) => ({ ...parse(raw), id: path.split('/').pop()!.replace(/\.yaml$/, '') }) as Product)
	.sort((a, b) => (a.order ?? 99) - (b.order ?? 99));

export const catalog: Catalog = {
	currency: site.currency, turnstileSiteKey: site.turnstileSiteKey,
	shop: { whatsapp: String(site.whatsapp), showWhatsapp: site.showWhatsapp === true, instagram: site.instagram || '', address: site.address },
	delivery: { zones: site.delivery?.zones ?? [], areas: site.delivery?.areas ?? [] },
	pickup: { mapsUrl: String(site.pickup?.mapsUrl || ''), image: String(site.pickup?.image || ''), hours: site.pickup?.hours ?? { en: '', ar: '' } },
	categories: site.categories, products,
	hero: { youtube: String(site.heroYoutube || ''), video: String(site.heroVideo || '') }
};
export const findProduct = (id: string) => catalog.products.find((p) => p.id === id);
// LRI/PDI keep "45 MAD" in order inside right-to-left text
export const money = (n: number) => `\u2066${n} ${catalog.currency}\u2069`;
// Delivery: fee in MAD for a neighborhood id. 'other' (somewhere else) has no fixed fee: returns null, to be agreed by phone.
// Returns undefined for an unknown id so callers can reject it.
export const OTHER_AREA = 'other';
export const findArea = (id: string) => catalog.delivery.areas.find((a) => a.id === id);
export function deliveryFee(areaId: string): number | null | undefined {
	if (areaId === OTHER_AREA) return null;
	const a = findArea(areaId);
	return a ? catalog.delivery.zones.find((z) => z.id === a.zone)?.fee : undefined;
}
