<script lang="ts">
	import { lang } from '#lib/lang.svelte';
	import OrderForm from '#lib/components/OrderForm.svelte';
	let { data } = $props();
	const p = $derived(data.product);
	let shown = $state(0);
	$effect(() => { p; shown = 0; });
</script>

<svelte:head><title>{lang.tr(p.name)} · Sakura Déco</title></svelte:head>
<a class="back" href="/">← {lang.t.back}</a>
<div class="prod">
	<div class="gal">
		<div class="aura" style:background-image="url({p.images[shown]})"></div>
		<div class="arch glow"><img src={p.images[shown]} alt={lang.tr(p.name)} style:view-transition-name={shown === 0 ? `p-${p.id}` : null} /></div>
		{#if p.images.length > 1}
			<div class="thumbs">{#each p.images as src, i}<button type="button" class="tb" class:on={i === shown} onclick={() => (shown = i)} aria-label="Photo {i + 1}"><img {src} alt="" /></button>{/each}</div>
		{/if}
	</div>
	<div class="info">
		<h1>{lang.tr(p.name)}</h1>
		{#key p.id}<OrderForm product={p} />{/key}
	</div>
</div>
