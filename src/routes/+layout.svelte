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
	import ComingSoon from '#lib/components/ComingSoon.svelte';
	import Intro from '#lib/components/Intro.svelte';
	import { catalog } from '#lib/catalog';
	let { children } = $props();
	const titles: Record<string, string> = { '/shop': 'Shop · Sakura Déco', '/contact': 'Contact · Sakura Déco', '/cart': 'Cart · Sakura Déco' };
	const pageTitle = $derived(titles[page.url.pathname] ?? 'Sakura Déco · Small objects, shaped slowly');
	let progress = $state<HTMLElement>();
	// Coming soon: the teaser replaces the whole site. The owner can look around with /?preview (remembered in this browser); /?preview=off turns it back.
	let preview = $state(false);
	const teaser = $derived(catalog.comingSoon.enabled && !preview);
	// `app-ready` starts the hero reveals: wait until the splash curtain lifts so they play in view.
	let ready = false;
	function appReady() {
		if (ready) return;
		ready = true;
		document.documentElement.classList.add('app-ready');
		dispatchEvent(new Event('app-ready'));
	}
	onMount(() => {
		try {
			const q = new URLSearchParams(location.search).get('preview');
			if (q === 'off') localStorage.removeItem('sakura-preview');
			else if (q !== null) localStorage.setItem('sakura-preview', '1');
			preview = localStorage.getItem('sakura-preview') === '1';
		} catch {}
		lang.load();
		cart.load();
		// the splash calls appReady when it lifts; this timer is only a safety net
		const safety = setTimeout(appReady, teaser ? 0 : 2600);
		const stop = startScroll();
		const bar = (y: number) => { if (!progress) return; const max = document.documentElement.scrollHeight - innerHeight; progress.style.width = `${max > 0 ? (y / max) * 100 : 0}%`; };
		frame.add(bar);
		return () => { clearTimeout(safety); stop(); frame.delete(bar); };
	});
	$effect(() => { document.documentElement.lang = lang.code; document.documentElement.dir = lang.dir; });
	afterNavigate((n) => { if (n.type !== 'popstate') scrollTo({ top: 0, behavior: 'instant' }); });
</script>

{#if teaser}
	<Petals />
	<ComingSoon />
{:else}
<Intro onlift={appReady} />
{#if page.route.id !== '/product/[id]'}
	<Seo title={pageTitle} description={textEn.metaDesc} path={page.url.pathname} alt="Sakura Déco: handmade plaster and concrete decor from Morocco" />
{/if}
<div id="top"></div>
<div class="reading-progress" aria-hidden="true"><i bind:this={progress}></i></div>
<Petals />
<Header />
{@render children()}
<Footer />
{/if}
