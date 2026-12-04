import { findProduct } from './catalog';

// The cart lives in the visitor's browser (localStorage), so it survives reloads and closing the tab.
// No account, nothing on the server until they send the order. Colors are stored by their English name.
export type CartLine = { product: string; pack: string; color: string; qty: number };
export const CART_KEY = 'sakura-cart';
export const MAX_LINES = 15; // the server accepts at most this many different lines (Discord embed field limit)
export const MAX_QTY = 50;

const clampQty = (n: number) => Math.min(MAX_QTY, Math.max(1, Math.floor(Number(n)) || 1));

/** Product, pack and color for a line, or null when the product/pack no longer exists in the catalog. */
export function resolve(l: CartLine) {
	const p = findProduct(l.product);
	const k = p?.packs.find((x) => x.id === l.pack);
	if (!p || !k) return null;
	const c = p.colors.find((x) => x.en === l.color) ?? p.colors[0];
	return { p, k, c };
}

class Cart {
	lines = $state<CartLine[]>([]);
	/** Increments on every add, so the header badge can replay its bump animation. */
	bumps = $state(0);
	#ready = false;
	get count() { return this.lines.reduce((n, l) => n + l.qty, 0); }
	get items() { return this.lines.reduce((n, l) => n + (resolve(l)?.k.price ?? 0) * l.qty, 0); }

	load() {
		if (this.#ready) return;
		this.#ready = true;
		this.#read();
		// Keep several open tabs in sync.
		addEventListener('storage', (e) => { if (e.key === CART_KEY) this.#read(); });
	}
	#read() {
		let raw: unknown = [];
		try { raw = JSON.parse(localStorage.getItem(CART_KEY) || '[]'); } catch {}
		// Drop anything malformed or no longer in the catalog (a product or pack the owner removed).
		this.lines = (Array.isArray(raw) ? raw : [])
			.filter((l): l is CartLine => !!l && typeof l === 'object' && typeof l.product === 'string' && typeof l.pack === 'string')
			.map((l) => ({ product: l.product, pack: l.pack, color: String(l.color ?? ''), qty: clampQty(l.qty) }))
			.filter((l) => resolve(l))
			.slice(0, MAX_LINES);
	}
	#save() { try { localStorage.setItem(CART_KEY, JSON.stringify(this.lines)); } catch {} }

	/** Adds a line, or raises the quantity of an identical one. Returns false when the cart is full. */
	add(line: CartLine) {
		const same = this.lines.find((l) => l.product === line.product && l.pack === line.pack && l.color === line.color);
		if (same) same.qty = clampQty(same.qty + line.qty);
		else if (this.lines.length >= MAX_LINES) return false;
		else this.lines.push({ ...line, qty: clampQty(line.qty) });
		this.bumps++;
		this.#save();
		return true;
	}
	setQty(i: number, q: number) { if (this.lines[i]) { this.lines[i].qty = clampQty(q); this.#save(); } }
	remove(i: number) { this.lines.splice(i, 1); this.#save(); }
	clear() { this.lines = []; this.#save(); }
}
export const cart = new Cart();
