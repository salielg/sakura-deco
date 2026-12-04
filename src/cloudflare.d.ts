// Ambient declarations (no imports/exports in this file on purpose).
declare namespace Cloudflare {
	interface Env {
		TURNSTILE_SECRET: string;
		DISCORD_ORDERS_WEBHOOK: string;
		DISCORD_CONTACT_WEBHOOK: string;
		DISCORD_FEEDBACK_WEBHOOK: string;
	}
}
declare module 'cloudflare:workers' {
	export const env: Cloudflare.Env;
}
