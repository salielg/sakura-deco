<script lang="ts">
	import { onMount } from 'svelte';
	import { lang } from '#lib/lang.svelte';
	let { ondone }: { ondone: () => void } = $props();
	let gone = $state(false);
	let timer = 0;
	function dismiss() {
		if (gone) return;
		clearTimeout(timer); gone = true;
		try { sessionStorage.setItem('sakura-intro-seen', '1'); } catch {}
		ondone();
		setTimeout(() => document.body.classList.remove('intro-active'), 1200);
	}
	onMount(() => {
		if (!document.body.classList.contains('intro-active')) { ondone(); return; }
		timer = window.setTimeout(dismiss, 2900);
		const show = (e: PageTransitionEvent) => { if (e.persisted) dismiss(); };
		addEventListener('pageshow', show);
		return () => { clearTimeout(timer); removeEventListener('pageshow', show); };
	});
</script>

<div class="splash" class:is-gone={gone} aria-label="Sakura Déco">
	<div class="burst" aria-hidden="true">
		{#each Array(18) as _, i}<i style="--a:{i * 20}deg;--d:{150 + (i % 4) * 55}px;--dl:{0.45 + (i % 6) * 0.06}s"></i>{/each}
	</div>
	<img src="/logo.png" alt="" />
	<span class="splash-caption">{lang.t.splashCaption}</span>
	<button class="splash-skip" type="button" onclick={dismiss}>{lang.t.skip} <span aria-hidden="true">↗</span></button>
	<div class="splash-line"><i></i></div>
</div>
