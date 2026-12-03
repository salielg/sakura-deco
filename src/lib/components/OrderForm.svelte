<script lang="ts">
	import { lang } from '#lib/lang.svelte';
	import { money } from '#lib/catalog';
	import { submit } from '#lib/api';
	import Turnstile from './Turnstile.svelte';
	import type { Product } from '#lib/types';
	let { product }: { product: Product } = $props();
	// svelte-ignore state_referenced_locally
	let color = $state(product.colors[0].en);
	// svelte-ignore state_referenced_locally
	let packId = $state(product.packs[0].id);
	let qty = $state(1);
	let name = $state(''), phone = $state(''), city = $state(''), message = $state(''), website = $state('');
	let method = $state<'pickup' | 'delivery'>('pickup');
	let token = $state('');
	let status = $state<'idle' | 'sending' | 'ok' | 'err'>('idle');
	let ts: Turnstile;
	const pack = $derived(product.packs.find((p) => p.id === packId) ?? product.packs[0]);
	export const price = () => pack.price;
	async function onsubmit(e: SubmitEvent) {
		e.preventDefault();
		status = 'sending';
		const ok = await submit({ kind: 'order', product: product.id, pack: packId, color, qty, name, phone, city, method, message, website, lang: lang.code, 'cf-turnstile-response': token });
		status = ok ? 'ok' : 'err';
		if (ok) { name = phone = city = message = ''; qty = 1; }
		ts?.reset();
	}
</script>

<div class="big foil">{money(pack.price)}</div>
<p class="desc">{lang.tr(product.desc)}</p>
<form {onsubmit} novalidate>
	<fieldset><legend>{lang.t.color}</legend>
		<div class="opts">{#each product.colors as c}<label><input type="radio" bind:group={color} value={c.en} /><span class="sw">{#if c.hex}<i style:background={c.hex}></i>{/if}{lang.tr(c)}</span></label>{/each}</div>
	</fieldset>
	<fieldset><legend>{lang.t.pack}</legend>
		<div class="opts">{#each product.packs as p}<label><input type="radio" bind:group={packId} value={p.id} /><span>{lang.tr(p.label)} · {money(p.price)}</span></label>{/each}</div>
	</fieldset>
	<h2>{lang.t.order}</h2>
	<label class="f">{lang.t.name}<input type="text" bind:value={name} required maxlength="80" autocomplete="name" /></label>
	<label class="f">{lang.t.phone}<input type="tel" bind:value={phone} required maxlength="20" autocomplete="tel" /></label>
	<label class="f">{lang.t.qty}<input type="number" bind:value={qty} min="1" max="50" required /></label>
	<label class="f">{lang.t.city}<input type="text" bind:value={city} required maxlength="60" /></label>
	<fieldset><legend>{lang.t.method}</legend>
		<div class="opts">
			<label><input type="radio" bind:group={method} value="pickup" /><span>{lang.t.pickup}</span></label>
			<label><input type="radio" bind:group={method} value="delivery" /><span>{lang.t.delivery}</span></label>
		</div>
	</fieldset>
	<label class="f">{lang.t.note}<textarea bind:value={message} rows="3" maxlength="500"></textarea></label>
	<input class="hp" bind:value={website} tabindex="-1" autocomplete="off" aria-hidden="true" />
	<Turnstile bind:token bind:this={ts} />
	<p class="total"><span>{lang.t.total}</span><b class="foil">{money(pack.price * (qty || 1))}</b></p>
	<small>{lang.t.cod}</small>
	<button class="btn" type="submit" disabled={status === 'sending'}>{lang.t.send}</button>
	{#if status !== 'idle'}
		<p class="msg" class:err={status === 'err'} role="status">{status === 'sending' ? lang.t.sending : status === 'ok' ? lang.t.ok : lang.t.err}</p>
	{/if}
</form>
