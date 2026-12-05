<script lang="ts">
	import { lang } from '#lib/lang.svelte';
	import { submit } from '#lib/api';
	import { magnetic } from '#lib/actions';
	import Turnstile from '#lib/components/Turnstile.svelte';
	import { catalog } from '#lib/catalog';
	import { s } from '#lib/shopText';
	const wa = `https://wa.me/${catalog.shop.whatsapp.replace(/\D/g, '')}`;
	let name = $state(''), phone = $state(''), message = $state(''), website = $state('');
	let token = $state('');
	let status = $state<'idle' | 'sending' | 'ok' | 'err'>('idle');
	let ts: Turnstile;
	async function onsubmit(e: SubmitEvent) {
		e.preventDefault();
		if (!(e.currentTarget as HTMLFormElement).reportValidity()) return;
		status = 'sending';
		const ok = await submit({ kind: 'contact', name, phone, message, website, lang: lang.code, 'cf-turnstile-response': token });
		status = ok ? 'ok' : 'err';
		if (ok) name = phone = message = '';
		ts?.reset();
	}
</script>

<svelte:head><title>{lang.code === 'ar' ? 'تواصلوا معنا — ساكورا ديكو' : 'Contact — Sakura Déco'}</title></svelte:head>

<main class="contact-main">
	<div class="section-marker"><span>{lang.t.mkCa}</span><span>{lang.t.mkCb}</span></div>
	<div class="contact-layout">
		<div class="contact-intro">
			<p class="eyebrow">{lang.t.contactEyebrow}</p>
			<h1>{@html lang.t.contactTitle}</h1>
			<p>{lang.t.contactBody}</p>
			<a class="btn-solid contact-wa" href={wa} target="_blank" rel="noopener">{s().ask} <b>→</b></a>
			<div class="contact-aside"><span class="tiny-flower">✳</span><span>{@html lang.t.contactAside}</span></div>
		</div>
		<form class="contact-form" {onsubmit} novalidate>
			<label><span>{lang.t.labelName}</span><input required bind:value={name} maxlength="80" autocomplete="name" placeholder={lang.t.namePlaceholder} /></label>
			<label><span>{lang.t.phone}</span><input required type="tel" bind:value={phone} maxlength="20" autocomplete="tel" placeholder={lang.t.phonePlaceholder} /></label>
			<label><span>{lang.t.labelMessage}</span><textarea required bind:value={message} rows="4" maxlength="1000" placeholder={lang.t.messagePlaceholder}></textarea></label>
			<input class="hp" bind:value={website} tabindex="-1" autocomplete="off" aria-hidden="true" />
			<Turnstile bind:token bind:this={ts} />
			<button class="submit-button" type="submit" use:magnetic disabled={status === 'sending'}><span>{status === 'sending' ? lang.t.sending : lang.t.sendNote}</span><b>↗</b></button>
			<div class="form-success" aria-live="polite" hidden={status !== 'ok'}><span class="success-seal">✳</span><p>{lang.t.contactSuccess}</p></div>
			<p class="form-error" role="alert" hidden={status !== 'err'}>{lang.t.err}</p>
		</form>
	</div>
	<div class="contact-bottom"><span>{lang.t.contactAsideEnd}</span><span>✳</span><a href="/shop">{lang.t.contactBrowse}</a></div>
</main>
