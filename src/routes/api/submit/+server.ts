import { json, type RequestHandler } from '@sveltejs/kit';
import { env } from 'cloudflare:workers';
import { catalog, findProduct } from '#lib/catalog';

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
	if (!name || !/^[+\d][\d\s().-]{6,19}$/.test(phone)) return json({ ok: false }, { status: 400 });

	let hook: string, embed: Record<string, unknown>;
	if (d.kind === 'contact') {
		if (!message) return json({ ok: false }, { status: 400 });
		hook = env.DISCORD_CONTACT_WEBHOOK;
		embed = { title: 'New contact message', color: 0xa3834a, fields: [{ name: 'Name', value: name }, { name: 'Phone', value: phone }, { name: 'Message', value: message }] };
	} else if (d.kind === 'order') {
		const p = findProduct(clip(d.product, 60));
		const k = p?.packs.find((x) => x.id === d.pack);
		const qty = Math.floor(Number(d.qty));
		const city = clip(d.city, 60);
		if (!p || !k || !(qty >= 1 && qty <= 50) || !city) return json({ ok: false }, { status: 400 });
		hook = env.DISCORD_ORDERS_WEBHOOK;
		embed = {
			title: 'New order: ' + p.name.en, url: `${new URL(request.url).origin}/product/${p.id}`, color: 0xecc6ca,
			fields: [
				{ name: 'Pack', value: k.label.en, inline: true }, { name: 'Color', value: clip(d.color, 40) || '-', inline: true }, { name: 'Quantity', value: String(qty), inline: true },
				{ name: 'Total', value: `${k.price * qty} ${catalog.currency} (${k.price} each)` },
				{ name: 'Customer', value: `${name}\n${phone}\n${city}` },
				{ name: 'Receive by', value: d.method === 'delivery' ? 'Delivery' : 'Pickup at shop', inline: true },
				{ name: 'Customer language', value: d.lang === 'ar' ? 'Arabic' : 'English', inline: true },
				{ name: 'Message', value: message || '-' }
			]
		};
	} else return json({ ok: false }, { status: 400 });

	const r = await fetch(hook, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ embeds: [embed], allowed_mentions: { parse: [] } }) });
	return r.ok ? json({ ok: true }) : json({ ok: false }, { status: 502 });
};
