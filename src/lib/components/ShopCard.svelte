<script lang="ts">
	import { lang } from '#lib/lang.svelte';
	import { money, catalog } from '#lib/catalog';
	import { s } from '#lib/shopText';
	import type { Product } from '#lib/types';
	let { product, tone = 0 }: { product: Product; tone?: number } = $props();
	const price = $derived(Math.min(...product.packs.map((p) => p.price)));
	const cat = $derived(catalog.categories.find((c) => c.id === product.category));
	const second = $derived(product.images[1]);
</script>

<article class="pcard" data-tone={tone % 4}>
	<a class="pcard-link" href="/product/{product.id}" aria-label="{lang.tr(product.name)}, {money(price)}">
		<div class="pcard-art">
			<img class="a" src={product.images[0]} alt="" loading="lazy" style:view-transition-name="p-{product.id}" />
			{#if second}<img class="b" src={second} alt="" loading="lazy" />{/if}
			{#if product.packs.some((k) => k.qty > 1)}<span class="pcard-tag">{lang.code === 'ar' ? 'أطقم' : 'Sets'}</span>{/if}
			<span class="pcard-cta">{s().order} <b>→</b></span>
		</div>
		<div class="pcard-body">
			{#if cat}<span class="pcard-cat">{lang.tr(cat)}</span>{/if}
			<h3>{lang.tr(product.name)}</h3>
			<div class="pcard-row">
				<span class="pcard-price"><small>{s().from}</small> {money(price)}</span>
				<span class="dots" aria-label="{product.colors.length} {s().colors}">{#each product.colors.slice(0, 5) as c}<i style:background={c.hex ?? '#ccc'}></i>{/each}</span>
			</div>
		</div>
	</a>
</article>
