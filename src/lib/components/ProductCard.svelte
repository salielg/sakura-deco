<script lang="ts">
	import { lang } from '#lib/lang.svelte';
	import { money } from '#lib/catalog';
	import { tilt } from '#lib/tilt';
	import type { Product } from '#lib/types';
	let { product }: { product: Product } = $props();
	const from = $derived(Math.min(...product.packs.map((p) => p.price)));
	const sets = $derived(product.packs.some((p) => p.qty > 1));
</script>

<a class="card" href="/product/{product.id}" use:tilt>
	<div class="arch glow">
		<img src={product.images[0]} alt={lang.tr(product.name)} loading="lazy" style:view-transition-name="p-{product.id}" />
		<span class="shine"></span>
		<span class="pill">{lang.t.viewPiece}</span>
	</div>
	<div class="meta">
		<h3>{lang.tr(product.name)}</h3>
		<p><span class="price">{lang.t.from} {money(from)}</span>{#if sets}<span class="tag">{lang.t.sets}</span>{/if}</p>
	</div>
</a>
