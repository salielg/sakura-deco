<script lang="ts">
	import { onMount } from 'svelte';
	import { flip } from 'svelte/animate';
	import { fly } from 'svelte/transition';
	import { Tween } from 'svelte/motion';
	import { lang } from '#lib/lang.svelte';
	import { catalog, money, deliveryFee, OTHER_AREA } from '#lib/catalog';
	import { cart, resolve, MAX_QTY } from '#lib/cart.svelte';
	import { send } from '#lib/api';
	import { magnetic } from '#lib/actions';
	import { s } from '#lib/shopText';
	import Turnstile from '#lib/components/Turnstile.svelte';
	import DeliveryFields from '#lib/components/DeliveryFields.svelte';
	import OrderDone, { type DoneLine } from '#lib/components/OrderDone.svelte';
	import ShopCard from '#lib/components/ShopCard.svelte';

	// The cart is in localStorage, so the server render can't know it: show the page only once it is read in the browser.
	let ready = $state(false);
	onMount(() => { cart.load(); ready = true; });

	let name = $state(''), phone = $state(''), area = $state(''), city = $state(''), message = $state(''), website = $state('');
	let method = $state<'delivery' | 'pickup'>('delivery');
	let token = $state('');
	let status = $state<'idle' | 'sending' | 'ok' | 'err'>('idle');
	let ts = $state<Turnstile>();
	let done = $state<{ ref?: string; lines: DoneLine[]; fee: number; total: number; method: 'delivery' | 'pickup' }>();

	const rows = $derived(cart.lines.map((l, i) => ({ l, i, r: resolve(l)!, key: `${l.product}|${l.pack}|${l.color}` })).filter((x) => x.r));
	const items = $derived(cart.items);
	const fee = $derived(method === 'pickup' ? 0 : deliveryFee(items));
	const total = $derived(items + fee);
	const toFree = $derived(Math.max(0, catalog.delivery.freeFrom - items));
	const still = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
	const tItems = new Tween(0, { duration: still ? 0 : 450 }), tFee = new Tween(0, { duration: still ? 0 : 450 }), tTotal = new Tween(0, { duration: still ? 0 : 550 });
	$effect(() => { tItems.target = items; tFee.target = fee; tTotal.target = total; });
	const feeLabel = $derived(fee === 0 && tFee.current < 0.5 ? s().free : money(Math.round(tFee.current)));
	const fill = (str: string, n: number) => str.replace('{n}', money(n));
	const suggest = $derived(catalog.products.filter((p) => !cart.lines.some((l) => l.product === p.id)).slice(0, 4));

	const detail = (r: NonNullable<ReturnType<typeof resolve>>) => `${lang.tr(r.k.label)} · ${lang.tr(r.c)}`;

	async function onsubmit(e: SubmitEvent) {
		e.preventDefault();
		const f = e.currentTarget as HTMLFormElement;
		if (!rows.length || !f.reportValidity()) return;
		status = 'sending';
		const res = await send({
			kind: 'cart', items: cart.lines.map((l) => ({ product: l.product, pack: l.pack, color: l.color, qty: l.qty })),
			name, phone, method, area: method === 'delivery' ? area : '', city: method === 'delivery' && area === OTHER_AREA ? city : '',
			message, website, lang: lang.code, 'cf-turnstile-response': token
		});
		if (res.ok) {
			done = { ref: res.ref, method, fee, total, lines: rows.map(({ l, r }) => ({ img: r.c.image ?? r.p.images[0], name: lang.tr(r.p.name), detail: `${l.qty} × ${detail(r)}`, price: r.k.price * l.qty })) };
			cart.clear();
			name = phone = area = city = message = '';
		}
		status = res.ok ? 'ok' : 'err';
		ts?.reset();
	}
</script>

<svelte:head><title>{s().cart} · Sakura Déco</title><meta name="robots" content="noindex" /></svelte:head>

<main class="ct">
	{#if status === 'ok' && done}
		<div class="ct-done"><OrderDone {...done} /></div>
	{:else if ready}
		<header class="ct-head">
			<span class="pd-kick">{s().cartKick}{#if cart.count}<b>{lang.pieces(cart.count)}</b>{/if}</span>
			<h1>{@html s().cartTitle}</h1>
			<p>{s().cartSub}</p>
		</header>

		{#if !rows.length}
			<section class="ct-empty">
				<div class="ct-empty-ico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8Z" /><path d="M9 8V6.5a3 3 0 0 1 6 0V8" /></svg><i></i><i></i><i></i></div>
				<h2>{s().cartEmpty}</h2>
				<p>{s().cartEmptySub}</p>
				<a class="btn-solid" href="/shop">{s().shopNow} <b>→</b></a>
			</section>
			<section class="ct-suggest">
				<h2>{s().featured}</h2>
				<div class="ct-suggest-grid">{#each suggest as p, i (p.id)}<ShopCard product={p} tone={i} />{/each}</div>
			</section>
		{:else}
			<div class="ct-grid">
				<div class="ct-left">
				<ul class="ct-lines">
					{#each rows as { l, i, r, key } (key)}
						<li class="ct-line" animate:flip={{ duration: still ? 0 : 350 }} out:fly={{ x: lang.code === 'ar' ? 40 : -40, duration: still ? 0 : 260 }} style:--hex={r.c.hex ?? '#e6dfd3'}>
							<a class="ct-img" href="/product/{r.p.id}"><img src={r.c.image ?? r.p.images[0]} alt={lang.tr(r.p.name)} loading="lazy" /></a>
							<div class="ct-info">
								<a class="ct-name" href="/product/{r.p.id}">{lang.tr(r.p.name)}</a>
								<p class="ct-detail"><i aria-hidden="true"></i>{detail(r)}</p>
								<p class="ct-each">{money(r.k.price)} · {lang.pieces(r.k.qty * l.qty)}</p>
							</div>
							<div class="pd-qty ct-qty"><div>
								<button type="button" aria-label={lang.t.decrease} disabled={l.qty <= 1} onclick={() => cart.setQty(i, l.qty - 1)}>−</button>
								<input type="number" min="1" max={MAX_QTY} value={l.qty} aria-label={lang.t.quantity} onchange={(e) => cart.setQty(i, Number(e.currentTarget.value))} />
								<button type="button" aria-label={lang.t.increase} disabled={l.qty >= MAX_QTY} onclick={() => cart.setQty(i, l.qty + 1)}>+</button>
							</div></div>
							{#key l.qty}<strong class="ct-price bump">{money(r.k.price * l.qty)}</strong>{/key}
							<button type="button" class="ct-remove" aria-label="{s().remove}: {lang.tr(r.p.name)}" onclick={() => cart.remove(i)}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" /></svg></button>
						</li>
					{/each}
				</ul>
				<a class="ct-more" href="/shop"><b>{lang.code === 'ar' ? '→' : '←'}</b> {s().keepShopping}</a>
				</div>

				<aside class="ct-side">
					<form class="pd-form ct-form" {onsubmit} novalidate>
						<h2>{s().checkout}</h2>
						<p class="pd-label">{s().choose}</p>
						<div class="pd-row">
							<label><span>{lang.t.fullName}</span><input bind:value={name} required maxlength="80" autocomplete="name" placeholder={lang.t.namePlaceholder} /></label>
							<label><span>{lang.t.phone}</span><input bind:value={phone} required type="tel" maxlength="20" autocomplete="tel" placeholder={lang.t.phonePlaceholder} /></label>
						</div>
						<DeliveryFields bind:method bind:area bind:city />
						<label class="pd-msg"><span>{lang.t.message}</span><textarea bind:value={message} rows="2" maxlength="500" placeholder={lang.t.messagePlaceholder}></textarea></label>
						<input class="hp" bind:value={website} tabindex="-1" autocomplete="off" aria-hidden="true" />
						<Turnstile bind:token bind:this={ts} />
						<div class="pd-lines"><div><span>{s().itemsLine}</span><b>{money(Math.round(tItems.current))}</b></div><div><span>{s().zoneFee}</span><b>{feeLabel}</b></div></div>
						{#if method === 'delivery'}<p class="pd-freehint" class:got={toFree === 0} aria-live="polite">{toFree === 0 ? s().freeGot : fill(s().freeAdd, toFree)}</p>{/if}
						<div class="pd-total"><span>{lang.t.total}</span><strong>{money(Math.round(tTotal.current))}</strong></div>
						<button class="btn-solid pd-submit" type="submit" use:magnetic disabled={status === 'sending'}>{status === 'sending' ? lang.t.sending : s().sendOrder} <b>→</b></button>
						<p class="pd-cash">{lang.t.cash}</p>
						<p class="pd-error" role="alert" hidden={status !== 'err'}>{lang.t.err}</p>
					</form>
				</aside>
			</div>
		{/if}
	{:else}
		<div class="ct-wait" aria-hidden="true"></div>
	{/if}
</main>
