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
	siteUrl: String(site.url || 'https://sakuradeco.shop').replace(/\/$/, ''),
	currency: site.currency, turnstileSiteKey: site.turnstileSiteKey,
	shop: { whatsapp: String(site.whatsapp), showWhatsapp: site.showWhatsapp === true, instagram: site.instagram || '', address: site.address },
	delivery: { fee: Number(site.delivery?.fee ?? 29), freeFrom: Number(site.delivery?.freeFrom ?? 200), zones: site.delivery?.zones ?? [], areas: site.delivery?.areas ?? [] },
	pickup: { holdDays: Math.max(1, Number(site.pickup?.holdDays ?? 3)), mapsUrl: String(site.pickup?.mapsUrl || ''), image: String(site.pickup?.image || ''), hours: site.pickup?.hours ?? { en: '', ar: '' } },
	categories: site.categories, products,
	comingSoon: {
		enabled: site.comingSoon?.enabled === true,
		launchDate: String(site.comingSoon?.launchDate || ''),
		title: site.comingSoon?.title ?? { en: 'Opening soon', ar: 'نفتح قريبًا' },
		message: site.comingSoon?.message ?? { en: 'Come back soon.', ar: 'عودوا إلينا قريبًا.' }
	},
	hero: { youtube: String(site.heroYoutube || ''), video: String(site.heroVideo || '') }
};
// Where the address and the Maps buttons lead: the owner's link, or a Google Maps search of the English address when none is set.
export const mapsHref = catalog.pickup.mapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(catalog.shop.address.en)}`;
export const findProduct = (id: string) => catalog.products.find((p) => p.id === id);
// LRI/PDI keep "45 MAD" in order inside right-to-left text
export const money = (n: number) => `\u2066${n} ${catalog.currency}\u2069`;
// Delivery: one flat fee for every city, free once the items total reaches `freeFrom`. Pickup is always free (callers handle that).
// 'other' (somewhere else) is accepted too: same fee, the owner confirms by phone.
export const OTHER_AREA = 'other';
export const findArea = (id: string) => catalog.delivery.areas.find((a) => a.id === id);
export const isKnownArea = (id: string) => id === OTHER_AREA || !!findArea(id);
export const deliveryFee = (items: number) => (items >= catalog.delivery.freeFrom ? 0 : catalog.delivery.fee);
