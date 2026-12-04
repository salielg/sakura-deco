import { json, type RequestHandler } from '@sveltejs/kit';
import { env } from 'cloudflare:workers';
import { catalog, findProduct, findArea, isKnownArea, deliveryFee, OTHER_AREA } from '#lib/catalog';

const clip = (s: unknown, n: number) => String(s ?? '').trim().slice(0, n);
const MAX_LINES = 15; // keep in sync with MAX_LINES in cart.svelte.ts (Discord allows 25 embed fields)
// Short order number the customer sees on the thank-you card and the owner sees in Discord. No 0/O/1/I to avoid misreading.
const ALPHA = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const newRef = () => 'SD-' + Array.from(crypto.getRandomValues(new Uint8Array(5)), (b) => ALPHA[b % ALPHA.length]).join('');

/** Delivery method, area and fee, always recomputed here (never trusted from the client). Null = invalid. */
function resolveDelivery(d: Record<string, unknown>, items: number) {
	if (d.method !== 'delivery' && d.method !== 'pickup') return null;
	const delivery = d.method === 'delivery';
	let fee = 0, where = clip(d.city, 60), zoneText = '-';
	if (delivery) {
		const areaId = clip(d.area, 40);
		if (!isKnownArea(areaId)) return null;
		if (areaId === OTHER_AREA) {
			if (!where) return null; // "somewhere else": we need their city/area
			where = `Somewhere else: ${where}`; zoneText = 'Outside zones: confirm delivery with the customer';
		} else {
			const a = findArea(areaId)!;
			const z = catalog.delivery.zones.find((x) => x.id === a.zone);
			where = a.en; zoneText = z?.en ?? '-';
		}
		fee = deliveryFee(items);
	}
	const feeText = !delivery ? 'Free (pickup)' : fee === 0 ? `Free (orders of ${catalog.delivery.freeFrom}+ ${catalog.currency})` : `${fee} ${catalog.currency}`;
	return { delivery, fee, where, zoneText, feeText };
}

export const POST: RequestHandler = async ({ request }) => {
	let d: Record<string, unknown>;
	try { d = await request.json(); } catch { return json({ ok: false }, { status: 400 }); }
	if (d.website) return json({ ok: true }); // honeypot: pretend success

	const body = new FormData();
	body.append('secret', env.TURNSTILE_SECRET);
	body.append('response', clip(d['cf-turnstile-response'], 2048));
	body.append('remoteip', request.headers.get('CF-Connecting-IP') ?? '');
	let verified = false;
	try {
		const v = (await (await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body })).json()) as { success: boolean };
		verified = v.success;
	} catch { return json({ ok: false }, { status: 502 }); }
	if (!verified) return json({ ok: false }, { status: 403 });

	const name = clip(d.name, 80), phone = clip(d.phone, 20), message = clip(d.message, 1000);
	// Feedback is anonymous-friendly: name optional, no phone. Contact and orders need both.
	if (d.kind !== 'feedback' && (!name || !/^[+\d][\d\s().-]{6,19}$/.test(phone))) return json({ ok: false }, { status: 400 });

	let hook: string, embed: Record<string, unknown>;
	const ref = newRef();
	if (d.kind === 'contact') {
		if (!message) return json({ ok: false }, { status: 400 });
		hook = env.DISCORD_CONTACT_WEBHOOK;
		embed = { title: 'New contact message', color: 0xa3834a, fields: [{ name: 'Name', value: name }, { name: 'Phone', value: phone }, { name: 'Message', value: message }] };
	} else if (d.kind === 'feedback') {
		if (!message) return json({ ok: false }, { status: 400 });
		hook = env.DISCORD_FEEDBACK_WEBHOOK;
		embed = { title: 'New feedback', color: 0xf2b27a, fields: [{ name: 'Name', value: name || 'Anonymous', inline: true }, { name: 'Customer language', value: d.lang === 'ar' ? 'Arabic' : 'English', inline: true }, { name: 'Feedback', value: message }] };
	} else if (d.kind === 'order' || d.kind === 'cart') {
		// One product (quick order on the product page) or several (cart). Prices always come from the catalog, never the client.
		const raw = d.kind === 'order' ? [{ product: d.product, pack: d.pack, color: d.color, qty: d.qty }] : d.items;
		if (!Array.isArray(raw) || raw.length < 1 || raw.length > MAX_LINES) return json({ ok: false }, { status: 400 });
		const lines = [];
		for (const l of raw as Record<string, unknown>[]) {
			const p = findProduct(clip(l?.product, 60));
			const k = p?.packs.find((x) => x.id === l?.pack);
			const qty = Math.floor(Number(l?.qty));
			if (!p || !k || !(qty >= 1 && qty <= 50)) return json({ ok: false }, { status: 400 });
			const color = clip(l?.color, 40);
			// Cart lines must name one of the product's colors; the quick order keeps its old lenient check.
			if (d.kind === 'cart' && !p.colors.some((c) => c.en === color)) return json({ ok: false }, { status: 400 });
			lines.push({ p, k, qty, color });
		}
		const items = lines.reduce((n, l) => n + l.k.price * l.qty, 0);
		const dl = resolveDelivery(d, items);
		if (!dl) return json({ ok: false }, { status: 400 });
		const cur = catalog.currency, total = items + dl.fee;
		const origin = new URL(request.url).origin;
		hook = env.DISCORD_ORDERS_WEBHOOK;
		const tail = [
			{ name: 'Delivery fee', value: dl.feeText, inline: true },
			{ name: 'Total', value: `${total} ${cur}`, inline: true },
			{ name: 'Customer', value: [name, phone, dl.where].filter(Boolean).join('\n') },
			{ name: 'Receive by', value: dl.delivery ? 'Delivery' : 'Pickup at shop', inline: true },
			{ name: 'Zone', value: dl.zoneText, inline: true },
			{ name: 'Customer language', value: d.lang === 'ar' ? 'Arabic' : 'English', inline: true },
			{ name: 'Message', value: message || '-' }
		];
		if (d.kind === 'order') {
			const { p, k, qty, color } = lines[0];
			embed = {
				title: `New order ${ref}: ${p.name.en}`, url: `${origin}/product/${p.id}`, color: 0xecc6ca,
				fields: [
					{ name: 'Pack', value: k.label.en, inline: true }, { name: 'Color', value: color || '-', inline: true }, { name: 'Quantity', value: String(qty), inline: true },
					{ name: 'Items', value: `${items} ${cur} (${k.price} each)` }, ...tail
				]
			};
		} else {
			const pieces = lines.reduce((n, l) => n + l.qty * l.k.qty, 0);
			embed = {
				title: `New cart order ${ref}: ${lines.length} ${lines.length === 1 ? 'product' : 'products'}`, color: 0xc0706a,
				description: `${pieces} ${pieces === 1 ? 'piece' : 'pieces'} in total`,
				fields: [
					...lines.map((l, i) => ({ name: `${i + 1}. ${l.p.name.en}`, value: `${l.qty} x ${l.k.label.en} · ${l.color}\n${l.k.price * l.qty} ${cur} (${l.k.price} each) · [view](${origin}/product/${l.p.id})` })),
					{ name: 'Items', value: `${items} ${cur}` }, ...tail
				]
			};
		}
		embed.footer = { text: `Order ${ref}` };
	} else return json({ ok: false }, { status: 400 });

	const r = await fetch(hook, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ embeds: [embed], allowed_mentions: { parse: [] } }) });
	if (!r.ok) return json({ ok: false }, { status: 502 });
	return json(d.kind === 'order' || d.kind === 'cart' ? { ok: true, ref } : { ok: true });
};
