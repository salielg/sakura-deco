<script lang="ts">
	import { onMount } from 'svelte';
	import { afterNavigate } from '$app/navigation';
	import { lang } from '#lib/lang.svelte';
	import { frame } from '#lib/scroll';
	let scrolled = $state(false), open = $state(false), hidden = $state(false), last = 0;
	afterNavigate(() => (open = false));
	onMount(() => {
		const f = (y: number) => { const s = y > 24; if (s !== scrolled) scrolled = s; const h = y > 260 && y > last + 2 && !open ? true : y < last - 2 || y < 120 ? false : hidden; if (h !== hidden) { hidden = h; document.documentElement.classList.toggle('nav-hidden', h); } last = y; };
		frame.add(f);
		return () => { frame.delete(f); };
	});
</script>

<header class="site-header" class:is-scrolled={scrolled} class:menu-open={open} class:is-hidden={hidden}>
	<a class="wordmark" href="/" aria-label="Sakura Déco"><img src="/logo.webp" alt="Sakura Déco" /></a>
	<nav class="main-nav" aria-label="Main">
		<a href="/shop">{lang.t.navCollection}</a>
		<a href="/#story">{lang.t.navStory}</a>
		<a href="/contact">{lang.t.navContact}</a>
	</nav>
	<div class="header-tools">
		<span class="made-in">{lang.t.madeIn}</span>
		<button class="language-switch" type="button" aria-label={lang.t.switchLabel} onclick={() => lang.toggle()}>{lang.t.switchTo}</button>
		<button class="menu-toggle" type="button" aria-expanded={open} aria-label={open ? lang.t.menuClose : lang.t.menuOpen} onclick={() => (open = !open)}><span></span><span></span></button>
	</div>
</header>
