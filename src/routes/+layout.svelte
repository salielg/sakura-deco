<script lang="ts">
	import '../app.css';
	import '../extra.css';
	import '../shop.css';
	import '../home.css';
	import '../life.css';
	import '../product.css';
	import '../cart.css';
	import { s, textEn } from '#lib/shopText';
	import { page } from '$app/state';
	import Seo from '#lib/components/Seo.svelte';
	import { onMount } from 'svelte';
	import { afterNavigate } from '$app/navigation';
	import { lang } from '#lib/lang.svelte';
	import { cart } from '#lib/cart.svelte';
	import { startScroll, frame } from '#lib/scroll';
	import Petals from '#lib/components/Petals.svelte';
	import Header from '#lib/components/Header.svelte';
	import Footer from '#lib/components/Footer.svelte';
	let { children } = $props();
	const titles: Record<string, string> = { '/shop': 'Shop · Sakura Déco', '/contact': 'Contact · Sakura Déco', '/cart': 'Cart · Sakura Déco' };
	const pageTitle = $derived(titles[page.url.pathname] ?? 'Sakura Déco · Small objects, shaped slowly');
	let progress: HTMLElement;
	onMount(() => {
		lang.load();
		cart.load();
		document.documentElement.classList.add('app-ready');
		dispatchEvent(new Event('app-ready'));
		const stop = startScroll();
		const bar = (y: number) => { const max = document.documentElement.scrollHeight - innerHeight; progress.style.width = `${max > 0 ? (y / max) * 100 : 0}%`; };
		frame.add(bar);
		return () => { stop(); frame.delete(bar); };
	});
	$effect(() => { document.documentElement.lang = lang.code; document.documentElement.dir = lang.dir; });
	afterNavigate((n) => { if (n.type !== 'popstate') scrollTo({ top: 0, behavior: 'instant' }); });
</script>

{#if page.route.id !== '/product/[id]'}
	<Seo title={pageTitle} description={textEn.metaDesc} path={page.url.pathname} alt="Sakura Déco: handmade plaster and concrete decor from Morocco" />
{/if}
<div id="top"></div>
<div class="reading-progress" aria-hidden="true"><i bind:this={progress}></i></div>
<Petals />
<Header />
{@render children()}
<Footer />
