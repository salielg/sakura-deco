<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import { onNavigate } from '$app/navigation';
	import { lang } from '#lib/lang.svelte';
	import { catalog } from '#lib/catalog';
	import Petals from '#lib/components/Petals.svelte';
	let { children } = $props();
	onMount(() => lang.load());
	$effect(() => { document.documentElement.lang = lang.code; document.documentElement.dir = lang.dir; });
	// Smooth page transitions (and the card-to-product image morph) where the browser supports it.
	onNavigate((nav) => {
		if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		return new Promise((resolve) => { document.startViewTransition(async () => { resolve(); await nav.complete; }); });
	});
	const wa = catalog.shop.whatsapp;
</script>

<svelte:head><title>Sakura Déco</title><meta name="theme-color" content="#1b1317" /></svelte:head>
<Petals />
<header class="bar">
	<a class="brand" href="/"><img src="/logo.png" alt="" /><span>Sakura Déco</span></a>
	<nav>
		<a href="/">{lang.t.shop}</a>
		<a href="/contact">{lang.t.contact}</a>
		<button type="button" class="lang" onclick={() => lang.toggle()}>{lang.t.switchTo}</button>
	</nav>
</header>
<main>{@render children()}</main>
<footer>
	<div class="mark" aria-hidden="true">Sakura Déco</div>
	<p>{lang.tr(catalog.shop.address)}</p>
	<p class="links"><a href="https://wa.me/{wa.replace(/\D/g, '')}" dir="ltr">{wa}</a>{#if catalog.shop.instagram}<a href={catalog.shop.instagram}>Instagram</a>{/if}</p>
</footer>
