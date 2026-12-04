import { json, type RequestHandler } from '@sveltejs/kit';
import { env } from 'cloudflare:workers';
import { catalog, findProduct, findArea, isKnownArea, deliveryFee, OTHER_AREA } from '#lib/catalog';

const clip = (s: unknown, n: number) => String(s ?? '').trim().slice(0, n);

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
	if (d.kind === 'contact') {
		if (!message) return json({ ok: false }, { status: 400 });
		hook = env.DISCORD_CONTACT_WEBHOOK;
		embed = { title: 'New contact message', color: 0xa3834a, fields: [{ name: 'Name', value: name }, { name: 'Phone', value: phone }, { name: 'Message', value: message }] };
	} else if (d.kind === 'feedback') {
		if (!message) return json({ ok: false }, { status: 400 });
		hook = env.DISCORD_FEEDBACK_WEBHOOK;
		embed = { title: 'New feedback', color: 0xf2b27a, fields: [{ name: 'Name', value: name || 'Anonymous', inline: true }, { name: 'Customer language', value: d.lang === 'ar' ? 'Arabic' : 'English', inline: true }, { name: 'Feedback', value: message }] };
	} else if (d.kind === 'order') {
		const p = findProduct(clip(d.product, 60));
		const k = p?.packs.find((x) => x.id === d.pack);
		const qty = Math.floor(Number(d.qty));
		if (!p || !k || !(qty >= 1 && qty <= 50)) return json({ ok: false }, { status: 400 });
		if (d.method !== 'delivery' && d.method !== 'pickup') return json({ ok: false }, { status: 400 });
		const delivery = d.method === 'delivery';

		// Flat delivery fee (free from the threshold), always recomputed here (never trust the client). Pickup is free.
		const items = k.price * qty;
		let fee = 0, where = clip(d.city, 60), zoneText = '-';
		if (delivery) {
			const areaId = clip(d.area, 40);
			if (!isKnownArea(areaId)) return json({ ok: false }, { status: 400 });
			if (areaId === OTHER_AREA) {
				if (!where) return json({ ok: false }, { status: 400 }); // "somewhere else": we need their city/area
				where = `Somewhere else: ${where}`; zoneText = 'Outside zones: confirm delivery with the customer';
			} else {
				const a = findArea(areaId)!;
				const z = catalog.delivery.zones.find((x) => x.id === a.zone);
				where = a.en; zoneText = z?.en ?? '-';
			}
			fee = deliveryFee(items);
		}
		const feeText = !delivery ? 'Free (pickup)' : fee === 0 ? `Free (orders of ${catalog.delivery.freeFrom}+ ${catalog.currency})` : `${fee} ${catalog.currency}`;
		const total = items + fee;
		hook = env.DISCORD_ORDERS_WEBHOOK;
		embed = {
			title: 'New order: ' + p.name.en, url: `${new URL(request.url).origin}/product/${p.id}`, color: 0xecc6ca,
			fields: [
				{ name: 'Pack', value: k.label.en, inline: true }, { name: 'Color', value: clip(d.color, 40) || '-', inline: true }, { name: 'Quantity', value: String(qty), inline: true },
				{ name: 'Items', value: `${items} ${catalog.currency} (${k.price} each)` },
				{ name: 'Delivery fee', value: feeText, inline: true },
				{ name: 'Total', value: `${total} ${catalog.currency}`, inline: true },
				{ name: 'Customer', value: [name, phone, where].filter(Boolean).join('\n') },
				{ name: 'Receive by', value: delivery ? 'Delivery' : 'Pickup at shop', inline: true },
				{ name: 'Zone', value: zoneText, inline: true },
				{ name: 'Customer language', value: d.lang === 'ar' ? 'Arabic' : 'English', inline: true },
				{ name: 'Message', value: message || '-' }
			]
		};
	} else return json({ ok: false }, { status: 400 });

	const r = await fetch(hook, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ embeds: [embed], allowed_mentions: { parse: [] } }) });
	return r.ok ? json({ ok: true }) : json({ ok: false }, { status: 502 });
};
