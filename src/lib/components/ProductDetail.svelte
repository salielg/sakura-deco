<script lang="ts">
	import { lang } from '#lib/lang.svelte';
	import { catalog, money } from '#lib/catalog';
	import { submit } from '#lib/api';
	import { magnetic, reveal } from '#lib/actions';
	import { s } from '#lib/shopText';
	import Turnstile from './Turnstile.svelte';
	import ShopCard from './ShopCard.svelte';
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
	let active = $state(0);
	const wa = $derived(`https://wa.me/${catalog.shop.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(`${lang.tr(p.name)} · ${lang.tr(pack.label)} · ${lang.tr(p.colors[colorIdx])}`)}`);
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

<svelte:head><title>{lang.tr(p.name)} · Sakura Déco</title><meta name="description" content={lang.tr(p.desc)} /><meta property="og:title" content="{lang.tr(p.name)} · Sakura Déco" /></svelte:head>

<main class="pd">
	<nav class="pd-crumb"><a href="/shop">{lang.code === 'ar' ? '→' : '←'} {s().backShop}</a><span>{catName}</span></nav>
	<div class="pd-grid">
		<div class="pd-gallery">
			<div class="pd-main"><img src={tiles[active].src} alt={lang.tr(p.name)} style={tiles[active].style} style:view-transition-name="p-{p.id}" fetchpriority="high" /></div>
			<div class="pd-thumbs">{#each tiles as tile, i}<button type="button" aria-label="{lang.tr(p.name)} {i + 1}" aria-pressed={active === i} onclick={() => (active = i)}><img src={tile.src} alt="" style={tile.style} /></button>{/each}</div>
		</div>
		<section class="pd-info">
			<span class="pd-cat">{catName}</span>
			<h1>{lang.tr(p.name)}</h1>
			{#key total}<p class="pd-price bump">{money(pack.price)}</p>{/key}
			<p class="pd-desc">{lang.tr(p.desc)}</p>
			<div class="pd-block"><p class="pd-label">{lang.t.color}: <b>{lang.tr(p.colors[colorIdx])}</b></p>
				<div class="pd-swatches">{#each p.colors as c, i}<button type="button" aria-label={lang.tr(c)} aria-pressed={colorIdx === i} onclick={() => (colorIdx = i)}><i style:background={c.hex ?? '#e6dfd3'}></i></button>{/each}</div></div>
			<div class="pd-block"><p class="pd-label">{lang.t.pack}</p>
				<div class="pd-packs">{#each p.packs as k, i}<button type="button" aria-pressed={packIdx === i} onclick={() => (packIdx = i)}><strong>{lang.tr(k.label)}</strong><small>{money(k.price)}</small></button>{/each}</div></div>

			{#if status === 'ok'}
				<div class="pd-done" aria-live="polite"><span>✿</span><h3>{s().thanks}</h3><p>{s().thanksBody}</p><a class="btn-line" href="/shop">{s().backShop}</a></div>
			{:else}
			<form class="pd-form" {onsubmit} novalidate>
				<p class="pd-label">{s().choose}</p>
				<div class="pd-row">
					<label><span>{lang.t.fullName}</span><input bind:value={name} required maxlength="80" autocomplete="name" placeholder={lang.t.namePlaceholder} /></label>
					<label><span>{lang.t.phone}</span><input bind:value={phone} required type="tel" maxlength="20" autocomplete="tel" placeholder={lang.t.phonePlaceholder} /></label>
				</div>
				<div class="pd-row">
					<label><span>{lang.t.city}</span><input bind:value={city} required maxlength="60" autocomplete="address-level2" placeholder={lang.t.cityPlaceholder} /></label>
					<div class="pd-qty"><span>{lang.t.quantity}</span><div><button type="button" aria-label={lang.t.decrease} onclick={() => step(-1)}>−</button><input type="number" min="1" max="50" bind:value={qty} aria-label={lang.t.quantity} /><button type="button" aria-label={lang.t.increase} onclick={() => step(1)}>+</button></div></div>
				</div>
				<div class="pd-method" role="radiogroup" aria-label={lang.t.delivery}>
					<label class:on={method === 'delivery'}><input type="radio" bind:group={method} value="delivery" />{lang.t.deliveryHome}</label>
					<label class:on={method === 'pickup'}><input type="radio" bind:group={method} value="pickup" />{lang.t.deliveryShop}</label>
				</div>
				<label class="pd-msg"><span>{lang.t.message}</span><textarea bind:value={message} rows="2" maxlength="500" placeholder={lang.t.messagePlaceholder}></textarea></label>
				<input class="hp" bind:value={website} tabindex="-1" autocomplete="off" aria-hidden="true" />
				<Turnstile bind:token bind:this={ts} />
				<div class="pd-total"><span>{lang.t.total}</span>{#key total}<strong class="bump">{money(total)}</strong>{/key}</div>
				<button class="btn-solid pd-submit" type="submit" use:magnetic disabled={status === 'sending'}>{status === 'sending' ? lang.t.sending : lang.t.order} <b>→</b></button>
				{#if catalog.shop.showWhatsapp}<a class="btn-line pd-wa" href={wa} target="_blank" rel="noopener">{s().waOrder}</a>{/if}
				<p class="pd-cash">{lang.t.cash}</p>
				<p class="pd-error" role="alert" hidden={status !== 'err'}>{lang.t.err}</p>
			</form>
			{/if}
		</section>
	</div>
	<section class="pd-related">
		<h2 class="words" use:reveal>{lang.t.related}</h2>
		<div class="grid">{#each related as r, i (r.id)}<ShopCard product={r} tone={i + 1} />{/each}</div>
	</section>
</main>
