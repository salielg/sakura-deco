<script lang="ts">
	import { lang } from '#lib/lang.svelte';
	import { catalog, mapsHref } from '#lib/catalog';
	import { reveal } from '#lib/actions';
	import { submit } from '#lib/api';
	import { s } from '#lib/shopText';
	import Turnstile from './Turnstile.svelte';
	const wa = `https://wa.me/${catalog.shop.whatsapp.replace(/\D/g, '')}`;

	// Feedback box: opens inline; Turnstile only loads once it is opened.
	let fbOpen = $state(false), fbName = $state(''), fbMsg = $state(''), fbHp = $state(''), token = $state('');
	let status = $state<'idle' | 'sending' | 'ok' | 'err'>('idle');
	let ts = $state<Turnstile>();
	function toggle() { fbOpen = !fbOpen; if (fbOpen && status === 'ok') status = 'idle'; }
	async function onsubmit(e: SubmitEvent) {
		e.preventDefault();
		if (!(e.currentTarget as HTMLFormElement).reportValidity()) return;
		status = 'sending';
		const ok = await submit({ kind: 'feedback', name: fbName, message: fbMsg, website: fbHp, lang: lang.code, 'cf-turnstile-response': token });
		status = ok ? 'ok' : 'err';
		if (ok) { fbName = fbMsg = ''; fbOpen = false; }
		ts?.reset();
	}
</script>

<footer class="foot rv" use:reveal>
	<div class="foot-main">
		<div class="foot-brand">
			<img src="/logo.webp" alt="Sakura Déco" />
			<p>{@html lang.t.footerNote}</p>
			<div class="foot-visit"><b>{s().visit}</b><span><a class="addr-link" href={mapsHref} target="_blank" rel="noopener">{lang.tr(catalog.shop.address)}</a></span><span>{lang.tr(catalog.pickup.hours)}</span></div>
			{#if catalog.shop.showWhatsapp}<a class="btn-solid light" href={wa} target="_blank" rel="noopener">{s().ask} <b>→</b></a>{/if}
		</div>
		<nav class="foot-col" aria-label="Shop">
			<h4>{s().shop}</h4>
			<a href="/shop">{s().allProducts}</a>
			{#each catalog.categories as c}<a href="/shop?cat={c.id}">{lang.tr(c)}</a>{/each}
		</nav>
		<div class="foot-col foot-contact">
			<h4>{lang.t.navContact}</h4>
			<a href="/contact">{lang.t.navContact}</a>
			<a href="/#story">{lang.t.navStory}</a>
			{#if catalog.shop.instagram}<a href={catalog.shop.instagram} target="_blank" rel="noopener">Instagram</a>{/if}
			<button type="button" class="ft-fbtn" aria-expanded={fbOpen} aria-controls="ft-fb" onclick={toggle}>{s().fb} <i>{fbOpen ? '−' : '+'}</i></button>
			{#if status === 'ok'}<p class="ft-ok" role="status">{s().fbThanks}</p>{/if}
			{#if fbOpen}
				<form id="ft-fb" class="ft-fb" {onsubmit} novalidate>
					<p class="ft-fbt">{s().fbTitle}</p>
					<label><span>{s().fbName}</span><input bind:value={fbName} maxlength="80" autocomplete="name" /></label>
					<label><span>{s().fbMsg}</span><textarea bind:value={fbMsg} required rows="3" maxlength="1000" placeholder={s().fbPh}></textarea></label>
					<input class="hp" bind:value={fbHp} tabindex="-1" autocomplete="off" aria-hidden="true" />
					<Turnstile bind:token bind:this={ts} />
					<div class="ft-fbrow">
						<button class="ft-send" type="submit" disabled={status === 'sending'}>{status === 'sending' ? s().fbSending : s().fbSend}</button>
						<button class="ft-cancel" type="button" onclick={() => (fbOpen = false)}>{s().fbCancel}</button>
					</div>
					{#if status === 'err'}<p class="ft-err" role="alert">{s().fbErr}</p>{/if}
				</form>
			{/if}
		</div>
	</div>
	<div class="foot-bottom"><span>© {new Date().getFullYear()} Sakura Déco</span><span>{lang.t.footMid}</span><a href="#top">{lang.t.footTop}</a></div>
</footer>
