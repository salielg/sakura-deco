import { catalog } from '#lib/catalog';

export const prerender = true;

export const GET = () =>
	new Response(
		catalog.comingSoon.enabled ? `User-agent: *\nDisallow: /\n` : `User-agent: *\nAllow: /\nDisallow: /cart\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${catalog.siteUrl}/sitemap.xml\n`,
		{ headers: { 'content-type': 'text/plain; charset=utf-8' } }
	);
