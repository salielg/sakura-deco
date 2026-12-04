<script lang="ts">
	import { lang } from '#lib/lang.svelte';
	import { catalog } from '#lib/catalog';
	import { page } from '$app/state';
	import { s } from '#lib/shopText';
	import ShopCard from '#lib/components/ShopCard.svelte';
	import Select from '#lib/components/Select.svelte';
	let filter = $state(page.url.searchParams.get('cat') ?? 'all'), sort = $state('new');
	const price = (p: (typeof catalog.products)[0]) => Math.min(...p.packs.map((k) => k.price));
	const list = $derived(
		catalog.products
			.filter((p) => filter === 'all' || (filter === 'sets' ? p.packs.some((k) => k.qty > 1) : p.category === filter))
			.toSorted((a, b) => (sort === 'low' ? price(a) - price(b) : sort === 'high' ? price(b) - price(a) : 0))
	);
	const chips = $derived([{ id: 'all', label: lang.t.filterAll }, ...catalog.categories.map((c) => ({ id: c.id, label: lang.tr(c) })), { id: 'sets', label: lang.t.filterSets }]);
</script>

<svelte:head><title>{s().shop} · Sakura Déco</title></svelte:head>

<main class="shop">
	<header class="shop-head">
		<p class="eyebrow">{s().shop} · {lang.pieces(catalog.products.length)}</p>
		<h1>{@html s().shopTitle}</h1>
		<p>{s().shopSub}</p>
	</header>
	<div class="shop-bar">
		<div class="chips" role="group">
			{#each chips as c}<button type="button" class:on={filter === c.id} aria-pressed={filter === c.id} onclick={() => (filter = c.id)}>{c.label}</button>{/each}
		</div>
		<div class="sort"><span>{s().sort}</span>
			<Select pill bind:value={sort} title={s().sort} options={[{ value: 'new', label: s().sNew }, { value: 'low', label: s().sLow }, { value: 'high', label: s().sHigh }]} />
		</div>
	</div>
	<div class="grid">
		{#each list as p, i (p.id)}<ShopCard product={p} tone={i} />{:else}<p class="empty">{s().none}</p>{/each}
	</div>
</main>
