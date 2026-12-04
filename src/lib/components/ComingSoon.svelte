<script lang="ts">
	import { onMount } from 'svelte';
	import { lang } from '#lib/lang.svelte';
	import { catalog } from '#lib/catalog';
	import { s } from '#lib/shopText';
	const c = catalog.comingSoon;
	// `launchDate` comes from /admin. A date without a time zone is read as Morocco time (UTC+1).
	const launch = (() => {
		if (!c.launchDate) return 0;
		const v = c.launchDate.trim().replace(' ', 'T');
		const t = Date.parse(/([zZ]|[+-]\d\d:?\d\d)$/.test(v) ? v : `${v}+01:00`);
		return Number.isNaN(t) ? 0 : t;
	})();
	let now = $state(0);
	onMount(() => { now = Date.now(); const id = setInterval(() => (now = Date.now()), 1000); return () => clearInterval(id); });
	const left = $derived(launch && now ? Math.max(0, launch - now) : -1);
	const parts = $derived(left < 0 ? [] : [
		[Math.floor(left / 864e5), s().soonDays],
		[Math.floor(left / 36e5) % 24, s().soonHours],
		[Math.floor(left / 6e4) % 60, s().soonMins],
		[Math.floor(left / 1e3) % 60, s().soonSecs]
	] as [number, string][]);
</script>

<svelte:head>
	<title>Sakura Déco · {c.title.en}</title>
	<meta name="robots" content="noindex, nofollow" />
</svelte:head>

<main class="cs">
	<button type="button" class="cs-lang" onclick={() => lang.toggle()} aria-label="English / العربية">
		<b class:on={lang.code === 'en'}>EN</b><b class:on={lang.code === 'ar'}>ع</b>
	</button>
	<span class="cs-blob a"></span><span class="cs-blob b"></span>
	<section class="cs-card">
		<img class="cs-logo" src="/logo.webp" alt="Sakura Déco" width="120" height="120" />
		<p class="cs-kick">{s().soonKick}</p>
		<h1>{lang.tr(c.title)}</h1>
		<i class="cs-rule" aria-hidden="true"></i>
		<p class="cs-msg">{lang.tr(c.message)}</p>
		{#if parts.length}
			{#if left > 0}
				<div class="cs-count" role="timer" aria-live="off">
					{#each parts as [n, label]}<div><b>{lang.pad(n)}</b><span>{label}</span></div>{/each}
				</div>
			{:else}
				<p class="cs-now">{s().soonNow}</p>
			{/if}
		{/if}
		{#if catalog.shop.instagram}
			<a class="cs-ig" href={catalog.shop.instagram} target="_blank" rel="noopener">{s().soonFollow}</a>
		{/if}
	</section>
</main>

<style>
	.cs { min-height: 100svh; display: grid; place-items: center; padding: 5rem 1.25rem 3rem; position: relative; overflow: hidden; background: radial-gradient(120% 90% at 50% 0%, var(--cream), var(--blush) 140%); text-align: center; }
	.cs-blob { position: absolute; border-radius: 50%; filter: blur(60px); opacity: .55; pointer-events: none; }
	.cs-blob.a { width: 34rem; height: 34rem; background: var(--sand); inset-block-start: -12rem; inset-inline-start: -10rem; }
	.cs-blob.b { width: 30rem; height: 30rem; background: var(--blush); inset-block-end: -12rem; inset-inline-end: -8rem; }
	.cs-lang { position: absolute; inset-block-start: 1.25rem; inset-inline-end: 1.25rem; display: flex; gap: 2px; padding: 4px; border: 0; border-radius: 99px; background: rgba(255, 255, 255, .6); cursor: pointer; z-index: 2; }
	.cs-lang b { padding: .35rem .8rem; border-radius: 99px; font-size: .8rem; font-weight: 600; color: var(--cocoa); }
	.cs-lang b.on { background: var(--cocoa); color: var(--cream); }
	.cs-card { position: relative; z-index: 1; max-width: 40rem; display: grid; justify-items: center; gap: 1.1rem; animation: csIn .9s cubic-bezier(.2, .7, .2, 1) both; }
	.cs-logo { width: 120px; height: 120px; border-radius: 50%; object-fit: cover; box-shadow: 0 14px 40px rgba(58, 42, 38, .16); }
	.cs-kick { margin: .6rem 0 0; font-size: .78rem; letter-spacing: .22em; text-transform: uppercase; color: var(--clay); font-weight: 600; }
	h1 { margin: 0; font-family: var(--font-display); font-weight: 400; font-size: clamp(2.4rem, 7vw, 4.4rem); line-height: 1.05; color: var(--cocoa); text-wrap: balance; }
	.cs-rule { width: 84px; height: 3px; border-radius: 3px; background: linear-gradient(90deg, var(--apricot), var(--clay)); }
	.cs-msg { margin: 0; max-width: 30rem; color: rgba(58, 42, 38, .75); line-height: 1.7; font-size: 1.05rem; }
	.cs-count { display: flex; gap: .7rem; margin-top: .6rem; }
	.cs-count div { min-width: 4.6rem; padding: .8rem .4rem; border-radius: 18px; background: rgba(255, 255, 255, .62); display: grid; gap: .15rem; }
	.cs-count b { font-family: var(--font-display); font-weight: 400; font-size: 2rem; line-height: 1; color: var(--cocoa); font-variant-numeric: tabular-nums; }
	.cs-count span { font-size: .68rem; letter-spacing: .1em; text-transform: uppercase; color: rgba(58, 42, 38, .6); }
	.cs-now { margin: .4rem 0 0; font-family: var(--font-display); font-size: 1.5rem; color: var(--clay); }
	.cs-ig { margin-top: .8rem; padding: .85rem 1.6rem; border-radius: 99px; background: var(--cocoa); color: var(--cream); text-decoration: none; font-weight: 600; font-size: .92rem; transition: transform .25s; }
	.cs-ig:hover { transform: translateY(-2px); }
	:global(html[dir='rtl']) .cs-kick, :global(html[dir='rtl']) .cs-count span { letter-spacing: 0; text-transform: none; }
	:global(html[dir='rtl']) h1 { font-weight: 600; line-height: 1.35; font-size: clamp(2rem, 6vw, 3.4rem); }
	@keyframes csIn { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: none; } }
	@media (prefers-reduced-motion: reduce) { .cs-card { animation: none; } }
	@media (max-width: 480px) { .cs-count { gap: .45rem; } .cs-count div { min-width: 3.8rem; } .cs-count b { font-size: 1.6rem; } }
</style>
