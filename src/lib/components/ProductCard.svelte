<script lang="ts">
	import { lang } from '#lib/lang.svelte';
	import { money } from '#lib/catalog';
	import { tilt } from '#lib/actions';
	import type { Product } from '#lib/types';
	let { product, index = 0, total = 5 }: { product: Product; index?: number; total?: number } = $props();
	const price = $derived(Math.min(...product.packs.map((p) => p.price)));
</script>

<article class="product-card">
	<a class="product-card-link" href="/product/{product.id}" use:tilt={{ amount: 3, target: '.product-art' }} aria-label="{lang.tr(product.name)} — {money(price)}">
		<div class="product-art" data-art={product.id}>
			<img src={product.images[0]} alt="" loading="lazy" style:view-transition-name="p-{product.id}" />
			<span class="detail-stamp" aria-hidden="true">صنع بحب</span>
		</div>
		<span class="card-index">{lang.pad(index + 1)} / {lang.pad(total)}</span>
		<span class="card-material">{lang.t.material}</span>
		<div class="product-card-info">
			<div><h3>{lang.tr(product.name)}</h3><span class="arabic">{lang.other(product.name)}</span></div>
			<span class="product-price">{money(price)} <b class="card-arrow">↗</b></span>
		</div>
	</a>
</article>
