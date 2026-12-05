<script lang="ts">
	import { lang } from '#lib/lang.svelte';
	import { catalog, money, deliveryFee, OTHER_AREA } from '#lib/catalog';
	import { send } from '#lib/api';
	import { cart } from '#lib/cart.svelte';
	import { Tween } from 'svelte/motion';
	import { gallery, magnetic, reveal } from '#lib/actions';
	import { s } from '#lib/shopText';
	import Turnstile from './Turnstile.svelte';
	import ShopCard from './ShopCard.svelte';
	import DeliveryFields from './DeliveryFields.svelte';
	import OrderDone, { type DoneLine } from './OrderDone.svelte';
	import type { Product } from '#lib/types';
	// Moves the node to <body>: the layout's page fade-in transform would otherwise trap position:fixed.
	const portal = (n: HTMLElement) => { document.body.append(n); return { destroy: () => n.remove() }; };
	let { product: p }: { product: Product } = $props();

	let colorIdx = $state(0), packIdx = $state(0), qty = $state(1);
	let name = $state(''), phone = $state(''), area = $state(''), city = $state(''), message = $state(''), website = $state('');
	let method = $state<'delivery' | 'pickup'>('delivery');
	let token = $state('');
	let status = $state<'idle' | 'sending' | 'ok' | 'err'>('idle');
	let ts: Turnstile;
	// Two-step form: 1 = details, 2 = delivery. Both steps stay mounted so Turnstile renders once; the inactive one is hidden.
	let step = $state<1 | 2>(1), formEl = $state<HTMLFormElement>(), formSeen = $state(true);
	const still = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
	const tItems = new Tween(0, { duration: still ? 0 : 450 }), tFee = new Tween(0, { duration: still ? 0 : 450 }), tTotal = new Tween(0, { duration: still ? 0 : 550 });
	const sticky = $derived(status !== 'ok' && !formSeen);
	$effect(() => {
		if (!formEl) return;
		const io = new IntersectionObserver(([e]) => (formSeen = e.isIntersecting), { threshold: 0.05 });
		io.observe(formEl);
		return () => io.disconnect();
	});
	const pack = $derived(p.packs[packIdx]);
	const items = $derived(pack.price * (qty || 1));
	// Delivery: flat fee for every city, free from `freeFrom` of items. Pickup always free. The server recomputes it.
	const fee = $derived(method === 'pickup' ? 0 : deliveryFee(items));
	const total = $derived(items + fee);
	const feeLabel = $derived(fee === 0 && tFee.current < 0.5 ? s().free : money(Math.round(tFee.current)));
	$effect(() => { tItems.target = items; tFee.target = fee; tTotal.target = total; });
	const toFree = $derived(Math.max(0, catalog.delivery.freeFrom - items));
	const fill = (str: string, n: number) => str.replace('{n}', money(n));
	const cat = $derived(catalog.categories.find((c) => c.id === p.category));
	const catName = $derived(cat ? lang.tr(cat) : '');
	// Same category first, then the rest; the row scrolls, so show them all.
	const related = $derived(catalog.products.filter((x) => x.id !== p.id).sort((a, b) => Number(b.category === p.category) - Number(a.category === p.category)));
	const facts = $derived(p.facts?.length ? p.facts.slice(0, 3).map((f) => lang.tr(f)) : [s().madeFact, s().madeFact2, s().madeFact3]);
	const proc = $derived([[s().p1, s().p1d], [s().p2, s().p2d], [s().p3, s().p3d], [s().p4, s().p4d]]);
	let rail = $state<HTMLElement>(), atStart = $state(true), atEnd = $state(false);
	// scrollLeft is negative in RTL, so work with its absolute value.
	const railCheck = () => { if (!rail) return; const x = Math.abs(rail.scrollLeft); atStart = x < 4; atEnd = x + rail.clientWidth >= rail.scrollWidth - 4; };
	const railGo = (d: 1 | -1) => { if (!rail) return; const c = rail.querySelector<HTMLElement>('.pcard'); const w = c ? c.offsetWidth + 16 : rail.clientWidth * 0.8; rail.scrollBy({ left: d * w * (lang.code === 'ar' ? -1 : 1), behavior: still ? 'auto' : 'smooth' }); };
	$effect(() => { if (!rail) return; railCheck(); const ro = new ResizeObserver(railCheck); ro.observe(rail); return () => ro.disconnect(); });
	let active = $state(0), slide = $state(1);
	const wa = $derived(`https://wa.me/${catalog.shop.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(`${lang.tr(p.name)} · ${lang.tr(pack.label)} · ${lang.tr(p.colors[colorIdx])}`)}`);
	const tiles = $derived(p.images.map((src) => ({ src, style: '' })));
	const show = (i: number, d: number) => { slide = d * (lang.code === 'ar' ? -1 : 1); active = i; };
	const pick = (i: number) => show(i, i > active ? 1 : -1);
	// A color can point at its own photo (`image` in the product file): choosing it slides the gallery there.
	const pickColor = (i: number) => {
		colorIdx = i;
		const at = p.images.indexOf(p.colors[i].image ?? '');
		if (at >= 0 && at !== active) pick(at);
	};
	const go = (d: 1 | -1) => show((active + d + tiles.length) % tiles.length, d);
	// Tap or click the photo to see it big. A swipe must not also count as a tap.
	let lb = $state<HTMLDialogElement>(), lbOpen = $state(false), swiped = false;
	const swipe = (d: 1 | -1) => { swiped = true; setTimeout(() => (swiped = false), 400); go(d); };
	const openLb = () => { if (!swiped) lbOpen = true; };
	const lbKey = (e: KeyboardEvent) => {
		if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
		e.preventDefault();
		go(((e.key === 'ArrowRight') !== (lang.code === 'ar') ? 1 : -1) as 1 | -1);
	};
	$effect(() => {
		if (!lb) return;
		if (lbOpen && !lb.open) lb.showModal();
		else if (!lbOpen && lb.open) lb.close();
		document.documentElement.style.overflow = lbOpen ? 'hidden' : '';
		return () => { document.documentElement.style.overflow = ''; };
	});
	const stepQty = (d: number) => (qty = Math.min(50, Math.max(1, (Number(qty) || 1) + d)));
	const stepOne = () => { const el = formEl!.querySelectorAll<HTMLInputElement>('[data-step1]'); for (const i of el) if (!i.reportValidity()) return false; return true; };
	const goTo = (n: 1 | 2) => { if (n === 2 && !stepOne()) return; step = n; formEl?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
	const toForm = () => formEl?.scrollIntoView({ block: 'center', behavior: 'smooth' });
	const icons = (n: number) => Math.min(Math.max(1, n), 6);
	// Add to cart: the button confirms for a moment and a small toast offers the cart.
	let addState = $state<'idle' | 'added' | 'full'>('idle'), toast = $state(false), tTimer = 0, aTimer = 0;
	function addToCart() {
		const ok = cart.add({ product: p.id, pack: pack.id, color: p.colors[colorIdx].en, qty: Number(qty) || 1 });
		addState = ok ? 'added' : 'full'; toast = ok;
		clearTimeout(aTimer); clearTimeout(tTimer);
		aTimer = window.setTimeout(() => (addState = 'idle'), ok ? 1800 : 3500);
		if (ok) tTimer = window.setTimeout(() => (toast = false), 4200);
	}
	$effect(() => () => { clearTimeout(aTimer); clearTimeout(tTimer); });
	let done = $state<{ ref?: string; lines: DoneLine[]; fee: number; total: number; method: 'delivery' | 'pickup' }>();
	async function onsubmit(e: SubmitEvent) {
		e.preventDefault();
		const f = e.currentTarget as HTMLFormElement;
		if (step === 1) { if (stepOne()) step = 2; return; } // Enter on step 1 = Continue
		if (!f.reportValidity()) return;
		status = 'sending';
		const r = await send({ kind: 'order', product: p.id, pack: pack.id, color: p.colors[colorIdx].en, qty, name, phone, city: method === 'delivery' && area === OTHER_AREA ? city : '', method, area: method === 'delivery' ? area : '', message, website, lang: lang.code, 'cf-turnstile-response': token });
		// Snapshot the summary before the form resets.
		if (r.ok) done = { ref: r.ref, method, fee, total, lines: [{ img: p.colors[colorIdx].image ?? p.images[0], name: lang.tr(p.name), detail: `${Number(qty) || 1} × ${lang.tr(pack.label)} · ${lang.tr(p.colors[colorIdx])}`, price: items }] };
		status = r.ok ? 'ok' : 'err';
		if (r.ok) { name = phone = area = city = message = ''; qty = 1; step = 1; }
		ts?.reset();
	}
</script>

<svelte:head><title>{lang.tr(p.name)} · Sakura Déco</title></svelte:head>

<main class="pd" style:--hex={p.colors[colorIdx].hex ?? '#e6dfd3'}>
	<nav class="pd-crumb"><a href="/shop">{lang.code === 'ar' ? '→' : '←'} {s().backShop}</a><span>{catName}</span></nav>
	<div class="pd-grid">
		<div class="pd-gallery">
			<div class="pd-stage" role="group" aria-label={lang.tr(p.name)} use:gallery={{ onswipe: swipe }}>
				<div class="pd-tilt">
					{#key colorIdx}<span class="pd-halo"></span>{/key}
					<div class="pd-main" style:--dir={slide}>{#key active}<img src={tiles[active].src} alt={lang.tr(p.name)} style={tiles[active].style} style:view-transition-name="p-{p.id}" fetchpriority="high" />{/key}</div>
				</div>
				<button type="button" class="pd-expand" aria-label={s().enlarge} aria-haspopup="dialog" onclick={openLb}>
					<span aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" /></svg></span>
				</button>
			</div>
			{#if tiles.length > 1}<div class="pd-thumbs">{#each tiles as tile, i}<button type="button" aria-label="{lang.tr(p.name)} {i + 1}" aria-pressed={active === i} onclick={() => pick(i)}><img src={tile.src} alt="" style={tile.style} /></button>{/each}</div>
			<div class="pd-dots">{#each tiles as _, i}<button type="button" aria-label="{lang.tr(p.name)} {i + 1}" aria-current={active === i} onclick={() => pick(i)}></button>{/each}</div>{/if}
			<dialog class="lb" bind:this={lb} onclose={() => (lbOpen = false)} onclick={(e) => { if (e.target === lb) lbOpen = false; }} onkeydown={lbKey} aria-label={lang.tr(p.name)}>
				<button type="button" class="lb-x" aria-label={s().closeLb} onclick={() => (lbOpen = false)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button>
				{#if tiles.length > 1}
					<button type="button" class="lb-nav lb-prev" aria-label={s().railPrev} onclick={() => go(-1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg></button>
					<button type="button" class="lb-nav lb-next" aria-label={s().railNext} onclick={() => go(1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg></button>
				{/if}
				<figure class="lb-fig" style:--dir={slide} use:gallery={{ onswipe: go }}>{#key active}<img src={tiles[active].src} alt={lang.tr(p.name)} style={tiles[active].style} />{/key}</figure>
				{#if tiles.length > 1}<div class="lb-dots">{#each tiles as _, i}<button type="button" aria-label="{lang.tr(p.name)} {i + 1}" aria-current={active === i} onclick={() => pick(i)}></button>{/each}</div>{/if}
			</dialog>
		</div>
		<section class="pd-info">
			<span class="pd-cat">{catName}</span>
			<h1>{lang.tr(p.name)}</h1>
			{#key items}<p class="pd-price bump">{money(pack.price)}</p>{/key}
			<p class="pd-desc">{lang.tr(p.desc)}</p>
			<div class="pd-block"><p class="pd-label">{lang.t.color}: <b>{lang.tr(p.colors[colorIdx])}</b></p>
				<div class="pd-swatches">{#each p.colors as c, i}<button type="button" aria-label={lang.tr(c)} aria-pressed={colorIdx === i} onclick={() => pickColor(i)}><i style:background={c.hex ?? '#e6dfd3'}></i></button>{/each}</div></div>
			<div class="pd-block"><p class="pd-label">{lang.t.pack}</p>
				<div class="pd-packs">{#each p.packs as k, i}<button type="button" aria-pressed={packIdx === i} onclick={() => (packIdx = i)}><span class="pk-ico" aria-hidden="true">{#each Array(icons(k.qty)) as _}<i></i>{/each}{#if k.qty > 6}<em>+{k.qty - 6}</em>{/if}</span><strong>{lang.tr(k.label)}</strong><small>{money(k.price)}</small></button>{/each}</div></div>
			<div class="pd-buy">
				<div class="pd-qty"><span>{lang.t.quantity}</span><div><button type="button" aria-label={lang.t.decrease} onclick={() => stepQty(-1)}>−</button><input type="number" min="1" max="50" bind:value={qty} aria-label={lang.t.quantity} /><button type="button" aria-label={lang.t.increase} onclick={() => stepQty(1)}>+</button></div></div>
				<button type="button" class="btn-solid pd-add" class:added={addState === 'added'} onclick={addToCart}>
					{#key addState}<span class="pd-add-in">{#if addState === 'added'}<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10.5l4 4 8-9" /></svg>{s().added}{:else}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8Z" /><path d="M9 8V6.5a3 3 0 0 1 6 0V8" /></svg>{s().addCart}{/if}</span>{/key}
				</button>
				{#if addState === 'full'}<p class="pd-error pd-full" role="alert">{s().cartFull}</p>{/if}
			</div>

			{#if status === 'ok'}
				{#if done}<OrderDone {...done} />{/if}
			{:else}
			<p class="pd-or"><span>{s().orOrder}</span></p>
			<form class="pd-form" {onsubmit} novalidate bind:this={formEl} id="order">
				<ol class="pd-steps" style:--p={step === 1 ? 0 : 1}>
					<li class:on={step >= 1} class:cur={step === 1}><button type="button" onclick={() => goTo(1)}><i>{step > 1 ? '✓' : '1'}</i>{s().stepDetails}</button></li>
					<li class:on={step >= 2} class:cur={step === 2}><button type="button" onclick={() => goTo(2)}><i>2</i>{s().stepDelivery}</button></li>
				</ol>
				<div class="pd-step" hidden={step !== 1}>
				<p class="pd-label">{s().choose}</p>
				<div class="pd-row">
					<label><span>{lang.t.fullName}</span><input data-step1 bind:value={name} required maxlength="80" autocomplete="name" placeholder={lang.t.namePlaceholder} /></label>
					<label><span>{lang.t.phone}</span><input data-step1 bind:value={phone} required type="tel" maxlength="20" autocomplete="tel" placeholder={lang.t.phonePlaceholder} /></label>
				</div>
				<button class="btn-solid pd-submit pd-next" type="button" onclick={() => goTo(2)}>{s().next} <b>→</b></button>
				</div>
				<div class="pd-step" hidden={step !== 2}>
				<button type="button" class="pd-back" onclick={() => goTo(1)}><b>←</b> {s().back}</button>
				<DeliveryFields bind:method bind:area bind:city />
				<label class="pd-msg"><span>{lang.t.message}</span><textarea bind:value={message} rows="2" maxlength="500" placeholder={lang.t.messagePlaceholder}></textarea></label>
				<input class="hp" bind:value={website} tabindex="-1" autocomplete="off" aria-hidden="true" />
				<Turnstile bind:token bind:this={ts} />
				<div class="pd-lines"><div><span>{s().itemsLine}</span><b>{money(Math.round(tItems.current))}</b></div><div><span>{s().zoneFee}</span><b>{feeLabel}</b></div></div>
				{#if method === 'delivery'}<p class="pd-freehint" class:got={toFree === 0} aria-live="polite">{toFree === 0 ? s().freeGot : fill(s().freeAdd, toFree)}</p>{/if}
				<div class="pd-total"><span>{lang.t.total}</span><strong>{money(Math.round(tTotal.current))}</strong></div>
				<button class="btn-solid pd-submit" type="submit" use:magnetic disabled={status === 'sending'}>{status === 'sending' ? lang.t.sending : lang.t.order} <b>→</b></button>
				{#if catalog.shop.showWhatsapp}<a class="btn-line pd-wa" href={wa} target="_blank" rel="noopener">{s().waOrder}</a>{/if}
				<p class="pd-cash">{lang.t.cash}</p>
				<p class="pd-error" role="alert" hidden={status !== 'err'}>{lang.t.err}</p>
				</div>
			</form>
			{/if}
		</section>
	</div>
	<section class="pd-made" use:reveal>
		<div class="pd-made-in">
			<div class="pd-made-txt">
				<span class="pd-kick">{s().madeKick}</span>
				<h2>{@html s().madeTitle}</h2>
				<ul class="pd-facts">{#each facts as f, i}<li style:--i={i}><i aria-hidden="true"><svg viewBox="0 0 20 20"><path d="M4 10.5l4 4 8-9" /></svg></i>{f}</li>{/each}</ul>
			</div>
			<ol class="pd-proc">
				{#each proc as [t, d], i}<li style:--i={i}><b>{String(i + 1).padStart(2, '0')}</b><strong>{t}</strong><span>{d}</span></li>{/each}
			</ol>
		</div>
	</section>
	<section class="pd-related">
		<div class="pd-rel-head">
			<h2 class="words" use:reveal>{lang.t.related}</h2>
			<div class="pd-rail-nav">
				<button type="button" aria-label={s().railPrev} disabled={atStart} onclick={() => railGo(-1)}>←</button>
				<button type="button" aria-label={s().railNext} disabled={atEnd} onclick={() => railGo(1)}>→</button>
			</div>
		</div>
		<div class="pd-rail" bind:this={rail} onscroll={railCheck}>{#each related as r, i (r.id)}<ShopCard product={r} tone={i + 1} />{/each}</div>
	</section>
</main>

<!-- The portaled nodes leave this component, so they sit inside a host that stays put: otherwise Svelte loses the component's end node and, when you jump to another product, deletes the new page with the old one. -->
<div class="pd-portals" style="display:contents">
{#if status !== 'ok'}<div class="pd-bar" use:portal class:show={sticky} aria-hidden={!sticky}><button type="button" class="btn-solid" tabindex={sticky ? 0 : -1} onclick={toForm}><span>{s().orderNow}</span><b class="pd-bar-price">{money(pack.price)}</b></button></div>{/if}
<div class="cart-toast" use:portal class:show={toast} role="status" aria-hidden={!toast}>
	<img src={p.images[0]} alt="" />
	<div><b>{s().addedToast}</b><small>{lang.tr(p.name)} · {lang.tr(pack.label)}</small></div>
	<a class="btn-solid" href="/cart" tabindex={toast ? 0 : -1}>{s().viewCart} <b>→</b></a>
	<button type="button" class="cart-toast-x" aria-label={s().closeMap} tabindex={toast ? 0 : -1} onclick={() => (toast = false)}>✕</button>
</div>
</div>
