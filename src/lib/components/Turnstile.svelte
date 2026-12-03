<script lang="ts">
	import { onMount } from 'svelte';
	import { catalog } from '#lib/catalog';
	let { token = $bindable('') }: { token?: string } = $props();
	let el: HTMLDivElement;
	let id: string | undefined;
	export function reset() { token = ''; if (id) window.turnstile?.reset(id); }
	onMount(() => {
		const draw = () => { id = window.turnstile!.render(el, { sitekey: catalog.turnstileSiteKey, theme: 'light', callback: (t) => (token = t), 'expired-callback': () => (token = '') }); };
		if (window.turnstile) draw();
		else {
			let s = document.querySelector<HTMLScriptElement>('script[data-ts]');
			if (!s) { s = document.createElement('script'); s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; s.async = true; s.dataset.ts = '1'; document.head.append(s); }
			s.addEventListener('load', draw, { once: true });
		}
		return () => { if (id) window.turnstile?.remove(id); };
	});
</script>

<div bind:this={el} class="turnstile"></div>
