<script lang="ts">
	import '../app.css';
	import '../extra.css';
	import { onMount } from 'svelte';
	import { afterNavigate, onNavigate } from '$app/navigation';
	import { lang } from '#lib/lang.svelte';
	import { startScroll, frame } from '#lib/scroll';
	import Splash from '#lib/components/Splash.svelte';
	import Cursor from '#lib/components/Cursor.svelte';
	import Petals from '#lib/components/Petals.svelte';
	import Header from '#lib/components/Header.svelte';
	import Footer from '#lib/components/Footer.svelte';
	let { children } = $props();
	let progress: HTMLElement;
	let lenis: { scrollTo: (n: number, o?: object) => void; resize: () => void; destroy: () => void } | undefined;

	function ready() {
		const root = document.documentElement;
		if (root.classList.contains('app-ready')) return;
		root.classList.add('app-ready');
		dispatchEvent(new Event('app-ready'));
	}
	onMount(() => {
		lang.load();
		const stop = startScroll();
		const bar = (y: number) => { const max = document.documentElement.scrollHeight - innerHeight; progress.style.width = `${max > 0 ? (y / max) * 100 : 0}%`; };
		frame.add(bar);
		if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
			import('lenis').then(({ default: Lenis }) => {
				const l = new Lenis({ duration: 1.15, easing: (v: number) => Math.min(1, 1.001 - Math.pow(2, -10 * v)), smoothWheel: true, anchors: true, autoRaf: true });
				document.documentElement.classList.add('lenis', 'lenis-smooth');
				lenis = l;
			}).catch(() => {});
		}
		return () => { stop(); frame.delete(bar); lenis?.destroy(); };
	});
	$effect(() => { document.documentElement.lang = lang.code; document.documentElement.dir = lang.dir; });
	afterNavigate(() => { lenis?.scrollTo(0, { immediate: true }); setTimeout(() => lenis?.resize(), 300); });
	// Page transitions + the card-to-product image morph (browsers with View Transitions).
	onNavigate((nav) => {
		if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		return new Promise((resolve) => { document.startViewTransition(async () => { resolve(); await nav.complete; }); });
	});
</script>

<div id="top"></div>
<Splash ondone={ready} />
<div class="reading-progress" aria-hidden="true"><i bind:this={progress}></i></div>
<Cursor />
<Petals />
<Header />
{@render children()}
<Footer />
