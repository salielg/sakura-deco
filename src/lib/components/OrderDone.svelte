<script lang="ts">
	import { onMount } from 'svelte';
	import { lang } from '#lib/lang.svelte';
	import { money, catalog } from '#lib/catalog';
	import { s } from '#lib/shopText';
	import PetalBurst from './PetalBurst.svelte';
	export type DoneLine = { img: string; name: string; detail: string; price: number };
	// Shown after a successful order (product page and cart): petals fall, the card stamps in with a summary.
	let { ref, lines, fee, total, method }: { ref?: string; lines: DoneLine[]; fee: number; total: number; method: 'delivery' | 'pickup' } = $props();
	let el: HTMLElement;
	onMount(() => el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));
</script>

<PetalBurst />
<div class="od" bind:this={el} aria-live="polite">
	<span class="od-stamp" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 2.5c1.6 2.4 1.6 4.6 0 6.6-1.6-2-1.6-4.2 0-6.6Zm9.5 7.3c-1.5 2.6-3.6 3.5-6 2.9 1-2.4 3-3.4 6-2.9Zm-3.6 11.1c-2.9-.7-4.3-2.4-4.4-4.9 2.6-.1 4.2 1.4 4.4 4.9Zm-11.8 0c.2-3.5 1.8-5 4.4-4.9-.1 2.5-1.5 4.2-4.4 4.9ZM2.5 9.8c3-.5 5 .5 6 2.9-2.4.6-4.5-.3-6-2.9Z" /><circle cx="12" cy="12.6" r="1.9" /></svg><b>{s().stamp}</b></span>
	<h3>{s().thanks}</h3>
	<p class="od-body">{s().thanksBody}</p>
	{#if ref}<div class="od-ref"><span>{s().refLabel}</span><strong dir="ltr">{ref}</strong><small>{s().refKeep}</small></div>{/if}
	<ul class="od-lines">
		{#each lines as l, i}<li style:--i={i}><img src={l.img} alt="" /><div><b>{l.name}</b><small>{l.detail}</small></div><span>{money(l.price)}</span></li>{/each}
	</ul>
	<div class="od-sum">
		<div><span>{method === 'pickup' ? lang.t.deliveryShop : s().zoneFee}</span><b>{fee === 0 ? s().free : money(fee)}</b></div>
		<div class="od-total"><span>{lang.t.total}</span><strong>{money(total)}</strong></div>
	</div>
	{#if method === 'pickup'}<p class="od-hold"><b>{s().holdTitle}</b> {s().holdNote.replace('{d}', lang.days(catalog.pickup.holdDays))}</p>{/if}
	<p class="od-cash">{lang.t.cash}</p>
	<a class="btn-solid od-btn" href="/shop">{s().keepShopping} <b>→</b></a>
</div>
