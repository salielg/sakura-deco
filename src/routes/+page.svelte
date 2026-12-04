<script lang="ts">
	import { lang } from '#lib/lang.svelte';
	import { catalog } from '#lib/catalog';
	import { reveal, words, magnetic, tilt } from '#lib/actions';
	import { s } from '#lib/shopText';
	import ShopCard from '#lib/components/ShopCard.svelte';
	const all = catalog.products;
	const pick = (id: string, i: number) => all.find((p) => p.id === id) ?? all[i % all.length];
	const A = pick('hamsa-incense', 0), B = pick('heart-photo-holder', 1), C = pick('ornament-candle', 2), D = pick('lotus-set', 3);
	const featured = all.slice(0, 4);
	const cats = $derived(catalog.categories.map((c) => ({ ...c, items: all.filter((p) => p.category === c.id) })).filter((c) => c.items.length));
	const wa = `https://wa.me/${catalog.shop.whatsapp.replace(/\D/g, '')}`;
	const trust = $derived([['✿', s().t1, s().t1d], ['◐', s().t2, s().t2d], ['⌂', s().t3, s().t3d], ['✦', s().t4, s().t4d]]);
	const how = $derived([[s().h1t, s().h1d], [s().h2t, s().h2d], [s().h3t, s().h3d]]);
</script>

<svelte:head><title>Sakura Déco · {lang.t.stillLife}</title></svelte:head>

<main class="home">
	<section class="h-hero">
		<span class="blob b1"></span><span class="blob b3"></span><span class="blob b2"></span>
		<div class="h-copy">
			<p class="eyebrow rv" use:reveal>{lang.t.madeIn}</p>
			<h1 class="words" use:words>{@html s().h1}</h1>
			<p class="deck rv" use:reveal style="--d:.2s">{s().deck}</p>
			<div class="h-cta rv" use:reveal style="--d:.3s">
				<a class="btn-solid" href="/shop" use:magnetic>{s().shopNow} <b>→</b></a>
				{#if catalog.shop.showWhatsapp}<a class="btn-line" href={wa} target="_blank" rel="noopener">{s().ask}</a>{/if}
			</div>
		</div>
		<div class="h-art" use:tilt={{ amount: 2 }}>
			<a class="art-main" href="/product/{A.id}"><img src={A.images[0]} alt={lang.tr(A.name)} fetchpriority="high" /></a>
			<a class="art-top" href="/product/{C.id}"><img src={C.images[0]} alt={lang.tr(C.name)} /></a>
			<a class="art-low" href="/product/{B.id}"><img src={B.images[0]} alt={lang.tr(B.name)} /></a>
			<div class="sticker"><i></i><span>{s().badge}</span></div>
		</div>
	</section>

	<section class="trust">
		{#each trust as [g, t, d]}<div><span class="ic">{g}</span><b>{t}</b><small>{d}</small></div>{/each}
	</section>

	<section class="cats">
		<div class="sec-head rv" use:reveal><p class="eyebrow">{s().catKick}</p><h2 class="words" use:words>{@html s().catTitle}</h2></div>
		<div class="cat-grid">
			{#each cats as c, i (c.id)}
				<a class="cat rv" use:reveal style="--d:{i * 0.08}s" data-tone={i % 4} href="/shop?cat={c.id}">
					<img src={c.items[0].images[0]} alt="" loading="lazy" />
					<span class="cat-label"><b>{lang.tr(c)}</b><small>{lang.pieces(c.items.length)}</small></span>
					<span class="cat-go">→</span>
				</a>
			{/each}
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

	<section class="story" id="story">
		<div class="story-art rv" use:reveal><img src={D.images[0]} alt="" loading="lazy" /></div>
		<div class="story-copy">
			<p class="eyebrow rv" use:reveal>{s().storyKick}</p>
			<h2 class="words" use:words>{@html s().storyTitle}</h2>
			<p class="rv" use:reveal style="--d:.2s">{s().storyBody}</p>
			<ul class="stats rv" use:reveal style="--d:.3s"><li>{s().st1}</li><li>{s().st2}</li><li>{s().st3}</li></ul>
			<a class="see-all" href="/contact">{s().meet} <b>→</b></a>
		</div>
	</section>

	<section class="how">
		<div class="sec-head rv" use:reveal><p class="eyebrow">{s().howKick}</p><h2 class="words" use:words>{@html s().howTitle}</h2></div>
		<div class="how-grid">
			{#each how as [t, d], i}<article class="rv" use:reveal style="--d:{i * 0.12}s" data-tone={i}><span>{lang.pad(i + 1)}</span><h3>{t}</h3><p>{d}</p></article>{/each}
		</div>
	</section>

	<section class="end">
		<h2 class="words" use:words>{@html s().endTitle}</h2>
		<a class="btn-solid light" href="/shop" use:magnetic>{s().endBtn} <b>→</b></a>
	</section>
</main>
