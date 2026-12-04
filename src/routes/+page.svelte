<script lang="ts">
	import { lang } from '#lib/lang.svelte';
	import { catalog } from '#lib/catalog';
	import { reveal, magnetic, tilt } from '#lib/actions';
	import { s } from '#lib/shopText';
	import ShopCard from '#lib/components/ShopCard.svelte';
	import Branch from '#lib/components/Branch.svelte';
	const all = catalog.products;
	const featured = all.slice(0, 4);
	const [a, b] = all;
</script>

<svelte:head><title>{lang.t.stillLife}</title></svelte:head>

<main>
	<section class="hero">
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

	<section class="intro" id="story">
		<div class="section-marker"><span>{lang.t.mk2a}</span><span>{lang.t.mk2b}</span></div>
		<div class="intro-layout">
			<p class="intro-aside">{@html lang.t.introAside}</p>
			<h2 class="reveal" use:reveal><span>{lang.t.intro1}</span><br /><em>{lang.t.intro2}</em></h2>
			<div class="intro-note"><span class="tiny-flower">✳</span><p>{lang.t.introBody}</p><a class="text-link" href="/contact"><span>{lang.t.meetMaker}</span> <b>↗</b></a></div>
		</div>
	</section>

	<section class="featured" id="collection">
		<div class="featured-head">
			<div><p class="eyebrow">{s().featured}</p><h2>{@html s().featuredTitle}</h2></div>
			<a class="see-all" href="/shop">{s().seeAll} <b>→</b></a>
		</div>
		<div class="grid">{#each featured as p, i (p.id)}<ShopCard product={p} tone={i} />{/each}</div>
		<a class="see-all big" href="/shop" use:magnetic>{s().seeAll} <b>→</b></a>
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
