// Serves the maintenance page for every address on maintenance.sakuradeco.shop.
// The page answers 503 + Retry-After (not 200) so search engines know it is temporary and keep the real pages indexed.
const FILE = /\.[a-z0-9]+$/i; // /logo.webp, /favicon.svg ... pass through as normal files

export default {
	async fetch(request, env) {
		const url = new URL(request.url);
		if (FILE.test(url.pathname)) return env.ASSETS.fetch(request);
		const page = await env.ASSETS.fetch(new URL('/', url));
		return new Response(page.body, {
			status: 503,
			headers: {
				'content-type': 'text/html; charset=utf-8',
				'cache-control': 'no-store',
				'retry-after': '3600',
				'x-robots-tag': 'noindex, nofollow'
			}
		});
	}
};
