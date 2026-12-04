<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { lang } from '#lib/lang.svelte';
	import { s } from '#lib/shopText';
	import { frame } from '#lib/scroll';
	import { cart } from '#lib/cart.svelte';
	import Logo from '#lib/components/Logo.svelte';

	let scrolled = $state(false), open = $state(false), hidden = $state(false), last = 0;
	let linksEl: HTMLElement | undefined = $state();
	let hoverIdx = $state(-1);
	let ind = $state({ x: 0, w: 0, on: false });

	const items = $derived([
		{ href: '/shop', label: lang.t.navCollection, match: (p: string) => p.startsWith('/shop') || p.startsWith('/product') },
		{ href: '/#story', label: lang.t.navStory, match: () => false },
		{ href: '/contact', label: lang.t.navContact, match: (p: string) => p.startsWith('/contact') }
	]);
	const active = $derived(items.findIndex((i) => i.match(page.url.pathname)));

	// Sliding blush pill: follows hover, rests on the current page.
	async function place() {
		await tick();
		const i = hoverIdx >= 0 ? hoverIdx : active;
		const a = linksEl?.querySelectorAll<HTMLElement>('a')[i];
		ind = a ? { x: a.offsetLeft, w: a.offsetWidth, on: true } : { ...ind, on: false };
	}
	$effect(() => { void lang.code; void active; void hoverIdx; place(); });

	afterNavigate(() => (open = false));
	onMount(() => {
		const f = (y: number) => {
			const sc = y > 24; if (sc !== scrolled) scrolled = sc;
			const h = y > 260 && y > last + 2 && !open ? true : y < last - 2 || y < 120 ? false : hidden;
			if (h !== hidden) { hidden = h; document.documentElement.classList.toggle('nav-hidden', h); }
			last = y;
		};
		frame.add(f);
		const r = () => place();
		addEventListener('resize', r);
		document.fonts?.ready.then(r);
		return () => { frame.delete(f); removeEventListener('resize', r); };
	});
	const key = (e: KeyboardEvent) => { if (e.key === 'Escape' && open) open = false; };
</script>

<svelte:window onkeydown={key} />

<header class="nv" class:scrolled class:hidden>
	<div class="nv-pill">
		<a class="nv-logo" href="/" aria-label="Sakura Déco"><Logo size={46} id="n" /><span>Sakura <em>Déco</em></span></a>

		<nav class="nv-links" aria-label="Main" bind:this={linksEl} onmouseleave={() => (hoverIdx = -1)}>
			<i class="nv-ind" class:on={ind.on} style="left:{ind.x}px;width:{ind.w}px" aria-hidden="true"></i>
			{#each items as it, i}
				<a href={it.href} class:on={i === active} aria-current={i === active ? 'page' : undefined} onmouseenter={() => (hoverIdx = i)} onfocus={() => (hoverIdx = i)} onblur={() => (hoverIdx = -1)}>{it.label}</a>
			{/each}
		</nav>

		<div class="nv-tools">
			<div class="nv-lang" role="group" aria-label={lang.t.switchLabel}>
				<button type="button" class:on={lang.code === 'en'} aria-pressed={lang.code === 'en'} aria-label="English" onclick={() => lang.set('en')}>EN</button>
				<button type="button" class="ar" class:on={lang.code === 'ar'} aria-pressed={lang.code === 'ar'} aria-label="العربية" onclick={() => lang.set('ar')}>ع</button>
			</div>
			<a class="nv-cart" href="/cart" class:on={page.url.pathname.startsWith('/cart')} aria-label="{s().cartOpen}{cart.count ? ` (${cart.count})` : ''}">
				<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8Z" /><path d="M9 8V6.5a3 3 0 0 1 6 0V8" /></svg>
				{#if cart.count}{#key cart.bumps}<b class="nv-count">{cart.count > 99 ? '99+' : cart.count}</b>{/key}{/if}
			</a>
			<a class="nv-cta" href="/shop">{s().order} <b>→</b></a>
			<button class="nv-burger" type="button" aria-expanded={open} aria-controls="nv-drawer" aria-label={open ? lang.t.menuClose : lang.t.menuOpen} onclick={() => (open = !open)}><span></span><span></span></button>
		</div>
	</div>
</header>

<!-- Outside the header so its hide-on-scroll transform never traps the fixed drawer -->
<div class="nv-scrim" class:open onclick={() => (open = false)} aria-hidden="true"></div>
<aside id="nv-drawer" class="nv-drawer" class:open aria-hidden={!open} inert={!open}>
	<div class="nv-d-top">
		<Logo size={52} id="d" drift={false} />
		<button class="nv-close" type="button" aria-label={lang.t.menuClose} onclick={() => (open = false)}>✕</button>
	</div>
	<nav class="nv-d-links" aria-label="Mobile">
		<a href="/" style="--i:0"><small>{lang.pad(1)}</small>{s().navHome}</a>
		{#each items as it, i}
			<a href={it.href} class:on={i === active} style="--i:{i + 1}"><small>{lang.pad(i + 2)}</small>{it.label}</a>
		{/each}
	</nav>
	<div class="nv-d-foot">
		<div class="nv-lang big" role="group" aria-label={lang.t.switchLabel}>
			<button type="button" class:on={lang.code === 'en'} onclick={() => lang.set('en')}>English</button>
			<button type="button" class="ar" class:on={lang.code === 'ar'} onclick={() => lang.set('ar')}>العربية</button>
		</div>
		<a class="btn-line nv-d-cart" href="/cart">{s().cart}{#if cart.count}<b>{cart.count}</b>{/if}</a>
		<a class="btn-solid nv-d-cta" href="/shop">{s().shopNow} <b>→</b></a>
		<p>{lang.t.madeIn}</p>
	</div>
	<svg class="nv-d-branch" viewBox="0 0 200 200" aria-hidden="true"><path d="M190 10C140 40 110 70 90 120S40 180 10 190" fill="none" stroke="#a3834a" stroke-width="2" stroke-linecap="round"/><path d="M120 75c-10-14-30-16-40-8M98 112c14-6 30 2 36 14" fill="none" stroke="#a3834a" stroke-width="1.5" stroke-linecap="round"/>{#each [[150,40],[112,70],[80,64],[132,126],[60,156]] as [x, y]}<g transform="translate({x} {y})"><circle r="7" fill="#f6d9d4"/><circle r="2.4" fill="#c0706a"/></g>{/each}</svg>
</aside>
