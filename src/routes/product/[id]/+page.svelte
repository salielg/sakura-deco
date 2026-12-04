<script lang="ts">
	import ProductDetail from '#lib/components/ProductDetail.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import { catalog } from '#lib/catalog';
	let { data } = $props();
	const p = $derived(data.product);
	const min = $derived(Math.min(...p.packs.map((k) => k.price)));
	const from = $derived(p.packs.length > 1 ? 'from ' : '');
	const fromCap = $derived(from ? 'From ' : '');
</script>

<Seo
	title="{p.name.en} · Sakura Déco"
	description="{p.desc.en} {fromCap}{min} {catalog.currency}. Pay on delivery."
	path="/product/{p.id}"
	card={p.id}
	alt="{p.name.en}, handmade by Sakura Déco, {from}{min} {catalog.currency}"
/>

<main class="product-main">
	{#key p.id}<ProductDetail product={p} />{/key}
</main>
