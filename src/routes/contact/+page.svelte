<script lang="ts">
	import { lang } from '#lib/lang.svelte';
	import { submit } from '#lib/api';
	import Turnstile from '#lib/components/Turnstile.svelte';
	let name = $state(''), phone = $state(''), message = $state(''), website = $state('');
	let token = $state('');
	let status = $state<'idle' | 'sending' | 'ok' | 'err'>('idle');
	let ts: Turnstile;
	async function onsubmit(e: SubmitEvent) {
		e.preventDefault();
		status = 'sending';
		const ok = await submit({ kind: 'contact', name, phone, message, website, lang: lang.code, 'cf-turnstile-response': token });
		status = ok ? 'ok' : 'err';
		if (ok) name = phone = message = '';
		ts?.reset();
	}
</script>

<div class="narrow"><h1 class="foil">{lang.t.cform}</h1><p class="lead">{lang.t.contactSub}</p></div>
<form class="narrow" {onsubmit} novalidate>
	<label class="f">{lang.t.name}<input type="text" bind:value={name} required maxlength="80" autocomplete="name" /></label>
	<label class="f">{lang.t.phone}<input type="tel" bind:value={phone} required maxlength="20" autocomplete="tel" /></label>
	<label class="f">{lang.t.cnote}<textarea bind:value={message} rows="5" required maxlength="1000"></textarea></label>
	<input class="hp" bind:value={website} tabindex="-1" autocomplete="off" aria-hidden="true" />
	<Turnstile bind:token bind:this={ts} />
	<button class="btn" type="submit" disabled={status === 'sending'}>{lang.t.csend}</button>
	{#if status !== 'idle'}
		<p class="msg" class:err={status === 'err'} role="status">{status === 'sending' ? lang.t.sending : status === 'ok' ? lang.t.cok : lang.t.err}</p>
	{/if}
</form>
