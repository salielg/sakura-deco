export type Text = { en: string; ar: string };
export type Color = Text & { hex?: string };
export interface Pack { id: string; qty: number; label: Text; price: number }
export interface Product { id: string; order: number; category: string; images: string[]; name: Text; desc: Text; colors: Color[]; packs: Pack[] }
export interface Catalog {
	currency: string; turnstileSiteKey: string;
	shop: { whatsapp: string; showWhatsapp: boolean; instagram: string; address: Text };
	categories: ({ id: string } & Text)[]; products: Product[];
	hero: { youtube: string; video: string };
}
