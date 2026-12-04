<script lang="ts">
	import Select from './Select.svelte';
	import { lang } from '#lib/lang.svelte';
	import { catalog, OTHER_AREA, mapsHref } from '#lib/catalog';
	import { s } from '#lib/shopText';
	import ZoneMap from './ZoneMap.svelte';
	// Delivery or pickup, neighborhood / other city, zone map and the pickup card. Used by the product page and the cart.
	let { method = $bindable('delivery'), area = $bindable(''), city = $bindable('') }: { method?: 'delivery' | 'pickup'; area?: string; city?: string } = $props();
	let mapOpen = $state(false);
	const mapsUrl = mapsHref;
	const areaOptions = $derived([...catalog.delivery.areas.map((a) => ({ value: a.id, label: lang.tr(a) })), { value: OTHER_AREA, label: s().areaOther }]);
</script>

<div class="pd-method" role="radiogroup" aria-label={lang.t.delivery}>
	<label class:on={method === 'delivery'}><input type="radio" bind:group={method} value="delivery" />{lang.t.deliveryHome}</label>
	<label class:on={method === 'pickup'}><input type="radio" bind:group={method} value="pickup" />{lang.t.deliveryShop}</label>
</div>
{#if method === 'delivery'}
	<div class="pd-area">
		<label><span>{s().area}</span>
			<Select bind:value={area} required options={areaOptions} placeholder={s().areaPick} />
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
				<dl><div><dt>{s().pickAddr}</dt><dd><a class="addr-link" href={mapsUrl} target="_blank" rel="noopener">{lang.tr(catalog.shop.address)}</a></dd></div><div><dt>{s().pickHours}</dt><dd>{lang.tr(catalog.pickup.hours)}</dd></div></dl>
			</div>
		</div>
		<p class="pd-hold"><b>{s().holdTitle}</b> {s().holdNote.replace('{d}', lang.days(catalog.pickup.holdDays))}</p>
	</div>
{/if}
<ZoneMap bind:open={mapOpen} selected={area} onpick={(id) => (area = id)} />
