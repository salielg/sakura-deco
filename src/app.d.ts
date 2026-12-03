declare global {
	namespace App {
	}
	interface Window { turnstile?: { render(el: HTMLElement, o: { sitekey: string; theme?: 'dark' | 'light'; callback: (t: string) => void; 'expired-callback'?: () => void }): string; reset(id?: string): void; remove(id?: string): void } }
}
export {};
