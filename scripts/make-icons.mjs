// Generates the tab icon set from the blossom mark. Run once: `node scripts/make-icons.mjs`
// (the results in /static are committed, so a normal build does not need to run this).
import { Resvg } from '@resvg/resvg-js';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { blossom, GREIGE } from './blossom.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = (f) => path.join(root, 'static', f);
const png = (svg, w) => new Resvg(svg, { fitTo: { mode: 'width', value: w } }).render().asPng();

// Round mark: used as the SVG favicon (scales cleanly, tiny file).
const round = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="32" fill="${GREIGE}"/>${blossom(32, 32, 54)}</svg>`;
// Square mark: phones round or mask the corners themselves, so no transparency and no circle.
// `flower` is the blossom diameter as a share of the canvas; 62% stays inside the maskable safe zone.
const square = (flower) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="${GREIGE}"/>${blossom(50, 50, flower)}</svg>`;

fs.writeFileSync(out('favicon.svg'), round + '\n');
fs.writeFileSync(out('favicon-32.png'), png(round, 32));
fs.writeFileSync(out('apple-touch-icon.png'), png(square(66), 180));
fs.writeFileSync(out('icon-192.png'), png(square(62), 192));
fs.writeFileSync(out('icon-512.png'), png(square(62), 512));

// favicon.ico (16/32/48 PNG frames) because some crawlers and old browsers still ask for /favicon.ico.
const sizes = [16, 32, 48];
const frames = sizes.map((s) => png(round, s));
const head = Buffer.alloc(6 + 16 * frames.length);
head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(frames.length, 4);
let offset = head.length;
frames.forEach((f, i) => {
	const o = 6 + 16 * i;
	head.writeUInt8(sizes[i], o); head.writeUInt8(sizes[i], o + 1); head.writeUInt8(0, o + 2); head.writeUInt8(0, o + 3);
	head.writeUInt16LE(1, o + 4); head.writeUInt16LE(32, o + 6); head.writeUInt32LE(f.length, o + 8); head.writeUInt32LE(offset, o + 12);
	offset += f.length;
});
fs.writeFileSync(out('favicon.ico'), Buffer.concat([head, ...frames]));

fs.writeFileSync(out('site.webmanifest'), JSON.stringify({
	name: 'Sakura Déco', short_name: 'Sakura Déco',
	description: 'Handmade cast plaster and concrete decor from Morocco.',
	start_url: '/', display: 'standalone', background_color: '#eee8dc', theme_color: '#eee8dc',
	icons: [
		{ src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any maskable' },
		{ src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
		{ src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml' }
	]
}, null, 2) + '\n');
console.log('icons written to static/');
