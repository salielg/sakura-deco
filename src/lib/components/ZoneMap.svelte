<script lang="ts">
	import { lang } from '#lib/lang.svelte';
	import { catalog, money, OTHER_AREA } from '#lib/catalog';
	import { s } from '#lib/shopText';

	let { open = $bindable(false), selected = '', onpick }: { open: boolean; selected: string; onpick: (id: string) => void } = $props();
	let dlg = $state<HTMLDialogElement>();

	// Placeholder geometry (percent of the 600x420 map). The owner will give the real areas later.
	const pos: Record<string, [number, number]> = {
		'sidi-moussa': [48, 31], tabriquet: [66, 62], 'hay-salam': [41, 67],
		bettana: [73, 24], lamrissa: [34, 21], 'hay-karima': [82, 43], medina: [62, 80]
	};
	const zoneIdx = (id: string) => catalog.delivery.zones.findIndex((z) => z.id === id) + 1;
	const zoneOf = (zoneId: string) => catalog.delivery.zones.find((z) => z.id === zoneId);

	$effect(() => {
		if (!dlg) return;
		if (open && !dlg.open) dlg.showModal();
		else if (!open && dlg.open) dlg.close();
	});
	const pick = (id: string) => { onpick(id); open = false; };
</script>

<dialog class="zm" bind:this={dlg} onclose={() => (open = false)} onclick={(e) => { if (e.target === dlg) open = false; }} aria-labelledby="zm-title">
	<div class="zm-head">
		<h3 id="zm-title">{s().zoneTitle}</h3>
		<button type="button" class="zm-x" aria-label={s().closeMap} onclick={() => (open = false)}>✕</button>
	</div>
	<p class="zm-hint">{s().zoneHint}</p>

	<div class="zm-map">
		<svg viewBox="0 0 600 420" preserveAspectRatio="none" aria-hidden="true">
			<rect width="600" height="420" fill="#faf3ea" />
			<ellipse cx="330" cy="210" rx="205" ry="190" fill="#f6e3c4" />
			<circle cx="330" cy="210" r="108" fill="#f6d9d4" />
			<circle cx="330" cy="210" r="108" fill="none" stroke="#c0706a" stroke-opacity=".35" stroke-dasharray="5 6" />
			<ellipse cx="330" cy="210" rx="205" ry="190" fill="none" stroke="#a3834a" stroke-opacity=".4" stroke-dasharray="5 6" />
			<path d="M0 0H118C150 70 96 130 128 200S150 330 96 420H0Z" fill="#cfe0dc" />
			<path d="M118 0C150 70 96 130 128 200S150 330 96 420" fill="none" stroke="#a9c4bf" stroke-width="3" />
			<path d="M100 392C250 352 410 396 600 340V420H96Z" fill="#cfe0dc" />
			<path d="M100 392C250 352 410 396 600 340" fill="none" stroke="#a9c4bf" stroke-width="3" />
		</svg>
		<span class="zm-sea">{s().sea}</span>
		<span class="zm-river">↓ {s().toMedina}</span>
		<span class="zm-shop" style="left:55%;top:47%"><i>✿</i><b>{s().shopPin}</b></span>
		{#each catalog.delivery.areas as a (a.id)}
			{#if pos[a.id]}
				<button type="button" class="zm-area z{zoneIdx(a.zone)}" class:on={selected === a.id} style="left:{pos[a.id][0]}%;top:{pos[a.id][1]}%" aria-pressed={selected === a.id} onclick={() => pick(a.id)}>{lang.tr(a)}</button>
			{/if}
		{/each}
	</div>

	<ul class="zm-legend">
		{#each catalog.delivery.zones as z, i (z.id)}
			<li><i class="z{i + 1}"></i><span>{lang.tr(z)}</span><b>{money(z.fee)}</b></li>
		{/each}
	</ul>
	<button type="button" class="zm-other" class:on={selected === OTHER_AREA} onclick={() => pick(OTHER_AREA)}>{s().areaOther} · {s().toAgree}</button>
</dialog>
