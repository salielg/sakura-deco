// Renders the share cards (what WhatsApp, Discord, Facebook... show when a link is pasted).
//   static/og/default.png     home, /shop, /contact and anything without its own card
//   static/og/<product>.png   one per product YAML file, so a new product gets a card on the next build
// It also writes src/lib/og.generated.json with a short hash per card. The page adds ?v=<hash> to the
// image address, so when a name, price, colour or photo changes the address changes too and chat apps
// fetch the new card instead of showing a cached old one.
// Run automatically before `npm run build` and `npm run dev` (see package.json).
import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';
import { parse } from 'yaml';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { blossom, GOLD } from './blossom.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const VERSION = 'v1'; // bump when the layout below changes, so every card is redrawn
const W = 1200, H = 630;
const INK = '#43392f', CREAM = '#f7f3ec', BLUSH = '#ecc6ca', GREIGE = '#e6dfd3', CLAY = '#a4524e';
const TONES = ['#ecc6ca', '#f6e3c4', '#d6dfc6', '#f6d9d4']; // blush, sand, sage, blush-light (same as the shop cards)

const site = parse(fs.readFileSync(path.join(root, 'src/content/site.yaml'), 'utf8'));
const domain = String(site.url || 'https://sakuradeco.shop').replace(/^https?:\/\//, '').replace(/\/$/, '');
const productDir = path.join(root, 'src/content/products');
const products = fs.readdirSync(productDir).filter((f) => f.endsWith('.yaml')).map((f) => ({ ...parse(fs.readFileSync(path.join(productDir, f), 'utf8')), id: f.replace(/\.yaml$/, '') }))
	.sort((a, b) => (a.order ?? 99) - (b.order ?? 99));

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fileBytes = (p) => fs.readFileSync(path.join(root, 'static', p.replace(/^\//, '')));
// resvg cannot decode WebP, so photos are converted to JPEG first (cache filled below, before any card is drawn).
const embed = new Map();
const dataUri = (p) => embed.get(p) ?? `data:image/png;base64,${fileBytes(p).toString('base64')}`;
async function preload(p) {
	if (embed.has(p) || p.endsWith('.png')) return;
	const jpg = await sharp(fileBytes(p)).resize({ width: 900, withoutEnlargement: true }).jpeg({ quality: 88 }).toBuffer();
	embed.set(p, `data:image/jpeg;base64,${jpg.toString('base64')}`);
}
const short = (x) => crypto.createHash('sha1').update(x).digest('hex').slice(0, 8);

// Greedy word wrap using an average glyph width (Instrument Serif is narrow). Shrinks the type if it needs more than 2 lines.
function fitName(name, maxWidth) {
	for (const size of [88, 76, 66, 56]) {
		const perLine = Math.floor(maxWidth / (size * 0.41));
		const lines = [];
		let cur = '';
		for (const w of name.split(/\s+/)) {
			if (cur && (cur + ' ' + w).length > perLine) { lines.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w;
		}
		if (cur) lines.push(cur);
		if (lines.length <= 2 || size === 56) return { lines, size };
	}
}

// The arch frame used all over the shop: a half circle on top, softly rounded corners at the bottom.
function arch(x, y, w, h, r = 18) {
	const t = w / 2;
	return `M${x},${y + t}A${t},${t} 0 0 1 ${x + w},${y + t}L${x + w},${y + h - r}Q${x + w},${y + h} ${x + w - r},${y + h}L${x + r},${y + h}Q${x},${y + h} ${x},${y + h - r}Z`;
}
const photo = (id, img, x, y, w, h) => `<clipPath id="${id}"><path d="${arch(x, y, w, h)}"/></clipPath><image href="${dataUri(img)}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id})"/>`;

const defs = `<defs><radialGradient id="glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${BLUSH}" stop-opacity=".75"/><stop offset="1" stop-color="${BLUSH}" stop-opacity="0"/></radialGradient></defs>`;
const mark = (x, y) => `${blossom(x + 20, y + 20, 40)}<text x="${x + 58}" y="${y + 29}" font-family="Instrument Serif" font-size="27" letter-spacing="5" fill="${GOLD}">SAKURA DÉCO</text>`;
const domainText = (x, y) => `<text x="${x}" y="${y}" font-family="DM Sans" font-size="21" letter-spacing="1.2" fill="${INK}" fill-opacity=".7">${esc(domain)}</text>`;
const frame = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${defs}<rect width="${W}" height="${H}" fill="${CREAM}"/>${inner}</svg>`;

function productCard(p, index) {
	const prices = p.packs.map((k) => k.price);
	const min = Math.min(...prices);
	const priceText = `${prices.some((x) => x !== min) || p.packs.length > 1 ? 'from ' : ''}${min} ${site.currency}`;
	const { lines, size } = fitName(p.name.en, 560);
	const lh = Math.round(size * 1.08);
	const top = Math.round(190 + size * 0.85);
	const nameSvg = lines.map((l, i) => `<text x="80" y="${top + i * lh}" font-family="Instrument Serif" font-size="${size}" fill="${INK}">${esc(l)}</text>`).join('');
	const afterName = top + (lines.length - 1) * lh;
	const priceY = afterName + 78;
	const dotsY = priceY + 52;
	const dots = (p.colors || []).slice(0, 6).map((c, i) => `<circle cx="${96 + i * 44}" cy="${dotsY}" r="17" fill="${c.hex || '#ddd'}" stroke="#fffaf2" stroke-width="3"/><circle cx="${96 + i * 44}" cy="${dotsY}" r="18.5" fill="none" stroke="${INK}" stroke-opacity=".18"/>`).join('');
	const ax = 700, ay = 52, aw = 420, ah = 526;
	const tone = TONES[index % TONES.length];
	return frame(`
		<circle cx="905" cy="318" r="330" fill="url(#glow)"/>
		<path d="${arch(ax + 26, ay + 24, aw, ah)}" fill="${tone}"/>
		<path d="${arch(ax - 14, ay - 14, aw + 28, ah + 28, 22)}" fill="none" stroke="${GOLD}" stroke-opacity=".55" stroke-width="2"/>
		${photo('a', p.images[0], ax, ay, aw, ah)}
		${mark(80, 70)}
		<text x="80" y="176" font-family="DM Sans" font-size="16" letter-spacing="5" fill="${CLAY}">HANDMADE IN MOROCCO</text>
		${nameSvg}
		<text x="80" y="${priceY}" font-family="Instrument Serif" font-style="italic" font-size="46" fill="${GOLD}">${esc(priceText)}</text>
		${dots}
		${domainText(80, 568)}`);
}

function defaultCard() {
	const ids = ['hamsa-incense', 'heart-photo-holder', 'ornament-candle'];
	const picks = ids.map((id) => products.find((p) => p.id === id)).filter(Boolean);
	for (const p of products) if (picks.length < 3 && !picks.includes(p) && p.id !== '9560417405df') picks.push(p);
	const cw = 158, gap = 20, ch = 360, startX = 650;
	const ys = [170, 80, 150];
	const arches = picks.slice(0, 3).map((p, i) => {
		const x = startX + i * (cw + gap), y = ys[i];
		return `<path d="${arch(x + 12, y + 14, cw, ch, 14)}" fill="${TONES[i]}"/>${photo('c' + i, p.images[0], x, y, cw, ch)}`;
	}).join('');
	const logoSize = 270;
	return frame(`
		<circle cx="900" cy="300" r="330" fill="url(#glow)"/>
		${arches}
		<clipPath id="lg"><circle cx="${80 + logoSize / 2}" cy="${64 + logoSize / 2}" r="${logoSize / 2}"/></clipPath>
		<circle cx="${80 + logoSize / 2 + 6}" cy="${64 + logoSize / 2 + 8}" r="${logoSize / 2}" fill="${BLUSH}"/>
		<image href="${dataUri('/logo.png')}" x="80" y="64" width="${logoSize}" height="${logoSize}" clip-path="url(#lg)"/>
		<text x="80" y="428" font-family="Instrument Serif" font-size="62" fill="${INK}">Small objects,</text>
		<text x="80" y="494" font-family="Instrument Serif" font-style="italic" font-size="62" fill="${GOLD}">shaped slowly.</text>
		<text x="80" y="540" font-family="DM Sans" font-size="18" letter-spacing=".8" fill="${INK}" fill-opacity=".72">Handmade plaster and concrete decor from Morocco</text>
		${domainText(80, 582)}`);
}

const fontFiles = ['InstrumentSerif-Regular.ttf', 'InstrumentSerif-Italic.ttf', 'DMSans-Variable.ttf'].map((f) => path.join(root, 'scripts/fonts', f));
async function render(svg) {
	const raw = new Resvg(svg, { font: { fontFiles, loadSystemFonts: false, defaultFontFamily: 'DM Sans' }, fitTo: { mode: 'width', value: W } }).render().asPng();
	// WhatsApp skips preview images that are too heavy (about 300 KB), so squeeze the PNG to a palette.
	return sharp(raw).png({ palette: true, quality: 82, effort: 9, compressionLevel: 9 }).toBuffer();
}

const outDir = path.join(root, 'static/og');
const manifestPath = path.join(root, 'src/lib/og.generated.json');
fs.mkdirSync(outDir, { recursive: true });
const old = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : {};
const manifest = {};
const jobs = [];

// The hash covers everything the card shows, so any visible change gives a new ?v= value.
const defaultPicks = ['hamsa-incense', 'heart-photo-holder', 'ornament-candle'].map((id) => products.find((p) => p.id === id)).filter(Boolean);
jobs.push({ id: 'default', hash: short(JSON.stringify([VERSION, domain, defaultPicks.map((p) => [p.id, short(fileBytes(p.images[0]))]), short(fileBytes('/logo.png'))])), svg: () => defaultCard() });
products.forEach((p, i) => {
	if (!p.images?.length || !p.packs?.length) { console.warn(`og: skipped ${p.id} (needs a photo and a pack)`); return; }
	const hash = short(JSON.stringify([VERSION, domain, site.currency, p.name.en, p.packs.map((k) => k.price), (p.colors || []).map((c) => c.hex), short(fileBytes(p.images[0])), i % TONES.length]));
	jobs.push({ id: p.id, hash, svg: () => productCard(p, i) });
});

for (const p of products) if (p.images?.length) await preload(p.images[0]);
let made = 0;
for (const j of jobs) {
	manifest[j.id] = j.hash;
	const file = path.join(outDir, `${j.id}.png`);
	if (old[j.id] === j.hash && fs.existsSync(file)) continue; // unchanged: keep the card we already drew
	fs.writeFileSync(file, await render(j.svg()));
	made++;
}
// Drop cards of products that no longer exist.
for (const f of fs.readdirSync(outDir)) if (f.endsWith('.png') && !(f.slice(0, -4) in manifest)) fs.unlinkSync(path.join(outDir, f));
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
console.log(`og: ${jobs.length} cards (${made} drawn, ${jobs.length - made} unchanged)`);
