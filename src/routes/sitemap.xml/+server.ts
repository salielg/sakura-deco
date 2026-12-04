import { catalog } from '#lib/catalog';

// Public pages only. /cart and /admin are left out on purpose.
export const prerender = true;

export const GET = () => {
	const paths = ['/', '/shop', '/contact', ...catalog.products.map((p) => `/product/${p.id}`)];
	const urls = paths.map((p) => `\t<url><loc>${catalog.siteUrl}${p === '/' ? '' : p}</loc></url>`).join('\n');
	const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
	return new Response(body, { headers: { 'content-type': 'application/xml; charset=utf-8' } });
};
