<script lang="ts">
	import { lang } from '#lib/lang.svelte';
	import { catalog } from '#lib/catalog';
	import ProductCard from '#lib/components/ProductCard.svelte';
	let filter = $state('all');
	const chips = $derived([{ id: 'all', en: lang.t.all, ar: lang.t.all }, ...catalog.categories, { id: 'sets', en: lang.t.sets, ar: lang.t.sets }]);
	const list = $derived(catalog.products.filter((p) => filter === 'all' || (filter === 'sets' ? p.packs.some((k) => k.qty > 1) : p.category === filter)));
	const [a, b] = catalog.products;
</script>

<section class="hero">
	<div class="copy">
		<h1 class="foil rise">{lang.t.h1}</h1>
		<p class="lead rise" style="--d:.12s">{lang.t.sub}</p>
		<a class="btn rise" style="--d:.24s" href="#collection">{lang.t.explore}</a>
	</div>
	<div class="art rise" style="--d:.1s">
		<div class="halo"></div>
		{#if a}<a class="arch big-arch" href="/product/{a.id}"><img src={a.images[0]} alt={lang.tr(a.name)} /></a>{/if}
		{#if b}<a class="arch small-arch" href="/product/{b.id}"><img src={b.images[0]} alt={lang.tr(b.name)} /></a>{/if}
		<svg class="badge" viewBox="0 0 200 200" aria-hidden="true">
			<defs><path id="ring" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" /></defs>
			<text><textPath href="#ring">{lang.t.badge}</textPath></text>
			<text x="100" y="118" text-anchor="middle" class="glyph">✿</text>
		</svg>
	</div>
</section>

<div class="ribbon" aria-hidden="true">
	<div class="track">
		{#each [0, 1] as _}{#each lang.t.ribbon as r}<span>{r}</span><i>✿</i>{/each}{/each}
	</div>
</div>

<section id="collection" class="collection">
	<h2>{lang.t.collection}</h2>
	<div class="chips">
		{#each chips as c}<button type="button" aria-pressed={filter === c.id} onclick={() => (filter = c.id)}>{lang.tr(c)}</button>{/each}
	</div>
	<div class="grid">
		{#each list as p (p.id)}<ProductCard product={p} />{:else}<p class="empty">{lang.t.none}</p>{/each}
	</div>
</section>
