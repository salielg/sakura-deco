<script lang="ts">
	import ProductDetail from '#lib/components/ProductDetail.svelte';
	let { data } = $props();
</script>

<main class="product-main">
	{#key data.product.id}<ProductDetail product={data.product} />{/key}
</main>
