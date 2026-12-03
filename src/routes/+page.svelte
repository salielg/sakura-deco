<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { lang } from '#lib/lang.svelte';
	import { catalog } from '#lib/catalog';
	import { frame } from '#lib/scroll';
	import { reveal, magnetic, tilt } from '#lib/actions';
	import ProductCard from '#lib/components/ProductCard.svelte';
	import HeroVideo from '#lib/components/HeroVideo.svelte';
	import Ribbon from '#lib/components/Ribbon.svelte';
	import Branch from '#lib/components/Branch.svelte';

	const all = catalog.products;
	let filter = $state('all');
	const list = $derived(all.filter((p) => filter === 'all' || (filter === 'sets' ? p.packs.some((k) => k.qty > 1) : p.category === filter)));
	const chips = $derived([{ id: 'all', label: lang.t.filterAll }, ...catalog.categories.map((c) => ({ id: c.id, label: lang.tr(c) })), { id: 'sets', label: lang.t.filterSets }]);
	const [a, b] = all;

	// --- pinned horizontal "walk" through the collection (desktop) ---
	let section: HTMLElement, track: HTMLElement, wrap: HTMLElement, bar: HTMLElement;
	let pinned = false, pinOverflow = 0, stickyTop = 0;
	const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
	function unpin() {
		pinned = false; if (!section) return;
		section.classList.remove('is-pinned'); section.style.height = '';
		wrap.style.position = wrap.style.top = wrap.style.overflow = ''; track.style.transform = '';
	}
	function layoutPin() {
		unpin();
		if (reduce() || innerWidth < 900) return;
		section.classList.add('is-pinned');
		const pad = parseFloat(getComputedStyle(section).paddingInlineStart || '0');
		const overflow = Math.max(0, track.scrollWidth - innerWidth + pad);
		if (overflow < 50) { section.classList.remove('is-pinned'); return; }
		pinned = true; pinOverflow = overflow;
		stickyTop = Math.max(96, (innerHeight - wrap.offsetHeight) / 2);
		wrap.style.position = 'sticky'; wrap.style.top = `${stickyTop}px`; wrap.style.overflow = 'visible';
		const hint = section.querySelector<HTMLElement>('.collection-hint');
		section.style.height = `${wrap.offsetTop + wrap.offsetHeight + overflow + (hint?.offsetHeight ?? 0) + 96}px`;
		step();
	}
	function step() {
		if (!pinned) return;
		const rtl = document.documentElement.dir === 'rtl';
		const pad = parseFloat(getComputedStyle(section).paddingInlineStart || '0');
		const max = track.scrollWidth - innerWidth + pad;
		const pinStart = scrollY + section.getBoundingClientRect().top + wrap.offsetTop - stickyTop;
		const pct = Math.max(0, Math.min(1, (scrollY - pinStart) / (pinOverflow || 1)));
		track.style.transform = `translate3d(${(rtl ? 1 : -1) * max * pct}px,0,0)`;
		if (bar) bar.style.transform = `translateX(${(rtl ? -1 : 1) * pct * 400}%)`;
	}
	function nativeProgress() {
		if (pinned || innerWidth >= 900) return;
		const span = track.scrollWidth - track.clientWidth, off = Math.abs(track.scrollLeft);
		bar.style.transform = `translateX(${(span ? Math.min(400, (off / span) * 400) : 0) * (document.documentElement.dir === 'rtl' ? -1 : 1)}%)`;
	}
	onMount(() => {
		frame.add(step);
		const re = () => layoutPin();
		addEventListener('resize', re); addEventListener('load', re);
		return () => { frame.delete(step); removeEventListener('resize', re); removeEventListener('load', re); unpin(); };
	});
	$effect(() => { list.length; lang.code; tick().then(layoutPin); });
</script>

<svelte:head><title>{lang.t.stillLife}</title></svelte:head>

<main>
	<section class="hero">
		<HeroVideo />
		<div class="hero-index"><span>{lang.pad(1)} / {lang.pad(all.length)}</span><span>{lang.t.idxR}</span></div>
		<div class="hero-copy">
			<p class="eyebrow reveal" use:reveal>{lang.t.heroEyebrow}</p>
			<h1 class="reveal" use:reveal><span>{lang.t.heroLine1}</span><br /><em>{lang.t.heroLine2}</em><span class="hero-period">.</span></h1>
			<p class="hero-deck reveal" use:reveal>{lang.t.heroDeck}</p>
			<a class="round-link reveal" use:reveal use:magnetic href="#collection"><span>{lang.t.discover}</span><b aria-hidden="true">↓</b></a>
		</div>
		<div class="hero-art" use:tilt={{ amount: 2 }} aria-label={a ? lang.tr(a.name) : ''}>
			{#if a}<a class="hero-arch" href="/product/{a.id}" tabindex="-1"><img src={a.images[0]} alt={lang.tr(a.name)} fetchpriority="high" /></a>{/if}
			{#if b}<a class="hero-mini" href="/product/{b.id}" tabindex="-1"><img src={b.images[0]} alt={lang.tr(b.name)} /></a>{/if}
			<svg class="hero-badge" viewBox="0 0 200 200" aria-hidden="true">
				<circle cx="100" cy="100" r="98" fill="var(--paper)" opacity=".94" /><defs><path id="ring" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" /></defs>
				<text><textPath href="#ring" textLength={lang.code === 'ar' ? undefined : 484} lengthAdjust="spacing">{lang.t.badge}</textPath></text>
				<text x="100" y="116" text-anchor="middle" class="glyph">✿</text>
			</svg>
		</div>
		<div class="hero-vertical">{lang.t.vertical}</div>
		<div class="hero-foot"><span>{lang.t.footL}</span><span>{lang.t.footR} <b>↘</b></span></div>
	</section>

	<Ribbon />

	<section class="intro" id="story">
		<div class="section-marker"><span>{lang.t.mk2a}</span><span>{lang.t.mk2b}</span></div>
		<div class="intro-layout">
			<p class="intro-aside">{@html lang.t.introAside}</p>
			<h2 class="reveal" use:reveal><span>{lang.t.intro1}</span><br /><em>{lang.t.intro2}</em></h2>
			<div class="intro-note"><span class="tiny-flower">✳</span><p>{lang.t.introBody}</p><a class="text-link" href="/contact"><span>{lang.t.meetMaker}</span> <b>↗</b></a></div>
		</div>
	</section>

	<section class="collection-section" id="collection" bind:this={section}>
		<div class="collection-heading">
			<div class="section-marker"><span>{lang.t.mk3a}</span><span>{lang.t.mk3b}</span></div>
			<div class="collection-headline"><h2>{@html lang.t.collectionTitle}</h2><p>{lang.t.collectionSub}</p></div>
			<div class="category-filters" role="group">
				{#each chips as c}<button class="filter-button" class:is-active={filter === c.id} aria-pressed={filter === c.id} type="button" onclick={() => (filter = c.id)}>{c.label}{#if c.id === 'all'} <sup>{lang.pad(all.length)}</sup>{/if}</button>{/each}
			</div>
		</div>
		<div class="collection-track-wrap" bind:this={wrap}>
			<div class="collection-track" bind:this={track} onscroll={nativeProgress}>
				{#each list as p (p.id)}<ProductCard product={p} index={all.indexOf(p)} total={all.length} />{/each}
			</div>
			<div class="track-progress"><span>{lang.pad(1)}</span><i><b bind:this={bar} style:width="{Math.max(20, 100 / Math.max(1, list.length))}%"></b></i><span>{lang.pad(list.length)}</span></div>
		</div>
		<p class="collection-hint">{lang.t.collectionHint}</p>
	</section>

	<section class="ritual">
		<div class="section-marker"><span>{lang.t.mk4a}</span><span>{lang.t.mk4b}</span></div>
		<div class="ritual-layout">
			<h2>{@html lang.t.ritualTitle}</h2>
			<p class="ritual-lede">{lang.t.ritualLede}</p>
			<div class="ritual-steps">
				<article><span>01</span><h3>{lang.t.stepOne}</h3><p>{lang.t.stepOneBody}</p></article>
				<article><span>02</span><h3>{lang.t.stepTwo}</h3><p>{lang.t.stepTwoBody}</p></article>
				<article><span>03</span><h3>{lang.t.stepThree}</h3><p>{lang.t.stepThreeBody}</p></article>
			</div>
		</div>
		<Branch />
	</section>

	<section class="closing-note">
		<span class="closing-kicker">{lang.code === 'ar' ? 'ببطء، وبعناية' : 'SLOWLY, WITH CARE'}</span>
		<p>{@html lang.t.closingLine}</p>
		<a href="#collection" class="closing-arrow" use:magnetic aria-label="Browse collection">↘</a>
	</section>
</main>
