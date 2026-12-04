<script lang="ts">
	import { lang } from '#lib/lang.svelte';
	import { catalog, OTHER_AREA } from '#lib/catalog';
	import { s } from '#lib/shopText';
	import ZoneMap from './ZoneMap.svelte';
	// Delivery or pickup, neighborhood / other city, zone map and the pickup card. Used by the product page and the cart.
	let { method = $bindable('delivery'), area = $bindable(''), city = $bindable('') }: { method?: 'delivery' | 'pickup'; area?: string; city?: string } = $props();
	let mapOpen = $state(false);
	const mapsUrl = $derived(catalog.pickup.mapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(catalog.shop.address.en)}`);
</script>

<div class="pd-method" role="radiogroup" aria-label={lang.t.delivery}>
	<label class:on={method === 'delivery'}><input type="radio" bind:group={method} value="delivery" />{lang.t.deliveryHome}</label>
	<label class:on={method === 'pickup'}><input type="radio" bind:group={method} value="pickup" />{lang.t.deliveryShop}</label>
</div>
{#if method === 'delivery'}
	<div class="pd-area">
		<label><span>{s().area}</span>
			<select bind:value={area} required>
				<option value="" disabled>{s().areaPick}</option>
				{#each catalog.delivery.areas as a (a.id)}<option value={a.id}>{lang.tr(a)}</option>{/each}
				<option value={OTHER_AREA}>{s().areaOther}</option>
			</select>
		</label>
		{#if area === OTHER_AREA}
			<label><span>{s().otherCity}</span><input bind:value={city} required maxlength="60" autocomplete="address-level2" placeholder={s().otherCityPh} /></label>
			<p class="pd-feenote">{s().feeNote}</p>
		{/if}
		<button type="button" class="pd-zonebtn" onclick={() => (mapOpen = true)}>{s().seeZone}</button>
	</div>
{:else}
	<div class="pd-pick">
		<a class="btn-line pd-mapsbtn" href={mapsUrl} target="_blank" rel="noopener">{s().pickMaps}</a>
		<div class="pd-pickcard">
			<img src={catalog.pickup.image} alt={s().pickAlt} loading="lazy" />
			<div>
				<h4>{s().pickTitle}</h4>
				<dl><div><dt>{s().pickAddr}</dt><dd>{lang.tr(catalog.shop.address)}</dd></div><div><dt>{s().pickHours}</dt><dd>{lang.tr(catalog.pickup.hours)}</dd></div></dl>
			</div>
		</div>
		<p class="pd-hold"><b>{s().holdTitle}</b> {s().holdNote.replace('{d}', lang.days(catalog.pickup.holdDays))}</p>
	</div>
{/if}
<ZoneMap bind:open={mapOpen} selected={area} onpick={(id) => (area = id)} />
