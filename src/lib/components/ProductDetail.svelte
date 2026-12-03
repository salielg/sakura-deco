<script lang="ts">
	import { lang } from '#lib/lang.svelte';
	import { catalog, money } from '#lib/catalog';
	import { submit } from '#lib/api';
	import { tilt, magnetic } from '#lib/actions';
	import Turnstile from './Turnstile.svelte';
	import ProductCard from './ProductCard.svelte';
	import type { Product } from '#lib/types';
	let { product: p }: { product: Product } = $props();

	let colorIdx = $state(0), packIdx = $state(0), qty = $state(1);
	let name = $state(''), phone = $state(''), city = $state(''), message = $state(''), website = $state('');
	let method = $state<'delivery' | 'pickup'>('delivery');
	let token = $state('');
	let status = $state<'idle' | 'sending' | 'ok' | 'err'>('idle');
	let ts: Turnstile;
	const pack = $derived(p.packs[packIdx]);
	const total = $derived(pack.price * (qty || 1));
	const cat = $derived(catalog.categories.find((c) => c.id === p.category));
	const catName = $derived(cat ? lang.tr(cat) : '');
	const related = $derived(catalog.products.filter((x) => x.id !== p.id).slice(0, 4));
	const tiles = $derived([
		{ src: p.images[0], style: '', label: '' },
		{ src: p.images[1] ?? p.images[0], style: p.images[1] ? '' : 'transform:scale(1.85);transform-origin:70% 30%', label: lang.t.detail2 },
		{ src: p.images[2] ?? p.images[0], style: p.images[2] ? '' : 'transform:scale(1.85);transform-origin:28% 76%', label: lang.t.detail3 }
	]);
	const step = (d: number) => (qty = Math.max(1, (Number(qty) || 1) + d));
	async function onsubmit(e: SubmitEvent) {
		e.preventDefault();
		const f = e.currentTarget as HTMLFormElement;
		if (!f.reportValidity()) return;
		status = 'sending';
		const ok = await submit({ kind: 'order', product: p.id, pack: pack.id, color: p.colors[colorIdx].en, qty, name, phone, city, method, message, website, lang: lang.code, 'cf-turnstile-response': token });
		status = ok ? 'ok' : 'err';
		if (ok) { name = phone = city = message = ''; qty = 1; }
		ts?.reset();
	}
</script>

<svelte:head><title>{lang.tr(p.name)} — Sakura Déco</title></svelte:head>

<div class="breadcrumb"><a href="/">{lang.t.backCollection}</a> &nbsp; / &nbsp; {lang.t.category} / {catName}</div>
<div class="product-detail-grid">
	<div class="detail-gallery">
		{#each tiles as tile, i}
			<div class="detail-art" use:tilt={{ amount: 3 }}>
				<img src={tile.src} alt={i === 0 ? lang.tr(p.name) : ''} style={tile.style} style:view-transition-name={i === 0 ? `p-${p.id}` : null} />
				{#if tile.label}<span class="detail-label">{tile.label}</span>{/if}
			</div>
		{/each}
	</div>
	<section class="product-info">
		<span class="product-kicker">{lang.t.category} / {catName}</span>
		<h1>{lang.tr(p.name)}</h1>
		<p class="arabic-name">{lang.code === 'en' ? p.name.ar : 'صُنعت يدوياً في المغرب'}</p>
		{#key total}<p class="product-starting bump">{money(pack.price)}</p>{/key}
		<p class="product-description">{lang.tr(p.desc)}</p>
		<div class="option-block"><p class="option-title">{lang.t.color}</p>
			<div class="swatch-row">{#each p.colors as c, i}<button type="button" class="swatch" aria-pressed={colorIdx === i} onclick={() => (colorIdx = i)}><i style:--swatch={c.hex ?? '#e6dfd3'}></i>{lang.tr(c)}</button>{/each}</div>
		</div>
		<div class="option-block"><p class="option-title">{lang.t.pack}</p>
			<div class="pack-row">{#each p.packs as k, i}<button type="button" class="pack-option" aria-pressed={packIdx === i} onclick={() => (packIdx = i)}><strong>{lang.tr(k.label)}</strong><small>{money(k.price)}</small></button>{/each}</div>
		</div>
		<form class="order-form" {onsubmit} novalidate>
			<div class="form-grid">
				<label class="field"><span>{lang.t.fullName}</span><input bind:value={name} required maxlength="80" autocomplete="name" placeholder={lang.t.namePlaceholder} /></label>
				<label class="field"><span>{lang.t.phone}</span><input bind:value={phone} required type="tel" maxlength="20" autocomplete="tel" placeholder={lang.t.phonePlaceholder} /></label>
			</div>
			<div class="form-grid">
				<label class="field"><span>{lang.t.quantity}</span>
					<span class="quantity-control"><button type="button" aria-label={lang.t.decrease} onclick={() => step(-1)}>−</button><input type="number" min="1" max="50" bind:value={qty} aria-label={lang.t.quantity} /><button type="button" aria-label={lang.t.increase} onclick={() => step(1)}>+</button></span></label>
				<label class="field"><span>{lang.t.city}</span><input bind:value={city} required maxlength="60" autocomplete="address-level2" placeholder={lang.t.cityPlaceholder} /></label>
			</div>
			<fieldset class="delivery-field" style="border:0;padding:0;margin:0"><legend class="delivery-label">{lang.t.delivery}</legend>
				<div class="delivery-options"><label><input type="radio" bind:group={method} value="delivery" /> {lang.t.deliveryHome}</label><label><input type="radio" bind:group={method} value="pickup" /> {lang.t.deliveryShop}</label></div>
			</fieldset>
			<label class="field"><span>{lang.t.message}</span><textarea bind:value={message} rows="2" maxlength="500" placeholder={lang.t.messagePlaceholder}></textarea></label>
			<input class="hp" bind:value={website} tabindex="-1" autocomplete="off" aria-hidden="true" />
			<Turnstile bind:token bind:this={ts} />
			<div class="total-line"><span>{lang.t.total}</span>{#key total}<strong class="bump">{money(total)}</strong>{/key}</div>
			<button class="submit-button" type="submit" use:magnetic disabled={status === 'sending'}><span>{status === 'sending' ? lang.t.sending : lang.t.order}</span><b>↗</b></button>
			<p class="cash-note">{lang.t.cash}</p>
			<div class="form-success" aria-live="polite" hidden={status !== 'ok'}><span class="success-seal">✳</span><p>{lang.t.orderSuccess}</p></div>
			<p class="form-error" role="alert" hidden={status !== 'err'}>{lang.t.err}</p>
		</form>
	</section>
</div>
<section class="related-section">
	<div class="section-marker"><span>{lang.t.mkRa}</span><span>{lang.t.mkRb}</span></div>
	<h2>{lang.t.related}</h2>
	<div class="related-grid">{#each related as r (r.id)}<ProductCard product={r} index={catalog.products.indexOf(r)} total={catalog.products.length} />{/each}</div>
</section>
