export type Text = { en: string; ar: string };
export type Color = Text & { hex?: string; image?: string };
export interface Pack { id: string; qty: number; label: Text; price: number }
export interface Zone extends Text { id: string }
export interface Area extends Text { id: string; zone: string }
export interface Product { id: string; order: number; category: string; images: string[]; name: Text; desc: Text; colors: Color[]; packs: Pack[]; facts?: Text[] }
export interface Catalog {
	siteUrl: string; currency: string; turnstileSiteKey: string;
	shop: { whatsapp: string; showWhatsapp: boolean; instagram: string; address: Text };
	delivery: { fee: number; freeFrom: number; zones: Zone[]; areas: Area[] };
	pickup: { holdDays: number; mapsUrl: string; image: string; hours: Text };
	categories: ({ id: string } & Text)[]; products: Product[];
	comingSoon: { enabled: boolean; launchDate: string; title: Text; message: Text };
	hero: { youtube: string; video: string };
}
