<script lang="ts">
	import Select from './Select.svelte';
	import { lang } from '#lib/lang.svelte';
	import { cities } from '#lib/cities';
	import { s } from '#lib/shopText';
	// City picker for delivery (searchable). Used by the product page and the cart. `city` is the city id from cities.ts.
	let { city = $bindable('') }: { city?: string } = $props();
	const options = $derived(
		cities.map((c) => ({ value: c.id, label: lang.tr(c), search: `${c.en} ${c.ar}` })).sort((a, b) => a.label.localeCompare(b.label, lang.code === 'ar' ? 'ar' : 'en'))
	);
</script>

<div class="pd-area">
	<label><span>{s().city}</span>
		<Select bind:value={city} required searchable {options} placeholder={s().cityPick} title={s().cityPick} searchPh={s().citySearch} empty={s().cityNone} />
	</label>
</div>
