<script lang="ts">
	// Splash: shows on every full page load (first visit and refresh), not on in-app navigation.
	// It is in the server HTML, so it covers the page from the very first paint. The timeline is pure CSS,
	// JS only lets a tap skip it, tells the layout when the curtain lifts, and removes the element.
	import { onMount } from 'svelte';
	import Logo from '#lib/components/Logo.svelte';
	let { onlift }: { onlift: () => void } = $props();
	const LIFT = 1700; // ms from page start until the curtain starts to lift (keep in sync with the CSS delay)
	const END = 2700; // ms until the element is gone
	let removed = $state(false);
	let skipped = $state(false);
	let lifted = false;
	function lift() { if (lifted) return; lifted = true; onlift(); }
	function skip() { skipped = true; lift(); }
	onMount(() => {
		const t = performance.now();
		if (matchMedia('(prefers-reduced-motion: reduce)').matches || t > END - 300) { removed = true; lift(); return; }
		const a = setTimeout(lift, Math.max(0, LIFT - t));
		const b = setTimeout(() => (removed = true), Math.max(0, END - t));
		return () => { clearTimeout(a); clearTimeout(b); };
	});
	// seeded so server and browser draw the same petals
	const petals = Array.from({ length: 10 }, (_, i) => ({
		x: 6 + ((i * 37) % 88),
		d: 0.15 + ((i * 53) % 70) / 100,
		t: 2.8 + ((i * 29) % 16) / 10,
		s: 0.7 + ((i * 17) % 6) / 10,
		w: i % 2 ? 40 : -40
	}));
</script>

{#if !removed}
	<div class="sd" class:skip={skipped} aria-hidden="true" onanimationend={(e) => { if (e.target === e.currentTarget) removed = true; }}>
		<div class="sd-petals">
			{#each petals as p}<i style="--x:{p.x}%;--d:{p.d}s;--t:{p.t}s;--s:{p.s};--w:{p.w}px"></i>{/each}
		</div>
		<div class="sd-core">
			<div class="sd-mark"><Logo size={104} id="sp" drift={false} /></div>
			<p class="sd-word"><span>Sakura</span> <em>Déco</em></p>
			<div class="sd-line"><i></i></div>
		</div>
		<button class="sd-hit" type="button" tabindex="-1" aria-label="Skip intro" onclick={skip}></button>
	</div>
{/if}

<style>
	.sd{position:fixed;inset:0;z-index:300;display:grid;place-items:center;overflow:hidden;background:radial-gradient(120% 90% at 50% 38%,#fffaf3,var(--cream,#faf3ea) 55%,#f1e0d2);clip-path:inset(0 0 0 0 round 0);animation:sd-out .9s cubic-bezier(.7,0,.2,1) 1.7s forwards}
	.sd.skip{animation-name:sd-skip;animation-duration:.6s;animation-delay:0s}
	@keyframes sd-out{0%{clip-path:inset(0 0 0 0 round 0);opacity:1}80%{opacity:1}100%{clip-path:inset(0 0 100% 0 round 0 0 50% 50% / 0 0 14vh 14vh);opacity:0;visibility:hidden}}
	@keyframes sd-skip{0%{clip-path:inset(0 0 0 0 round 0);opacity:1}80%{opacity:1}100%{clip-path:inset(0 0 100% 0 round 0 0 50% 50% / 0 0 14vh 14vh);opacity:0;visibility:hidden}}
	.sd-hit{position:absolute;inset:0;border:0;padding:0;background:transparent;cursor:pointer}
	.sd-core{position:relative;display:grid;justify-items:center;gap:1.1rem;pointer-events:none}
	.sd-mark{position:relative;animation:sd-pop 1.1s cubic-bezier(.2,.9,.2,1) both}
	.sd-mark::before{content:"";position:absolute;inset:-34%;border-radius:50%;background:radial-gradient(closest-side,#f6d9d4,transparent);opacity:0;animation:sd-glow 1.6s ease .3s forwards;z-index:-1}
	.sd-word{margin:0;display:flex;gap:.28em;direction:ltr;font:400 clamp(2.3rem,8vw,3.5rem)/1 'Instrument Serif',Georgia,serif;color:var(--cocoa,#3a2a26);letter-spacing:.005em}
	.sd-word span,.sd-word em{display:inline-block;animation:sd-rise .9s cubic-bezier(.2,.9,.2,1) both}
	.sd-word span{animation-delay:.45s}
	.sd-word em{font-style:italic;color:var(--clay,#c0706a);animation-delay:.62s}
	.sd-line{width:min(46vw,190px);height:2px;border-radius:2px;background:#c9a35a30;overflow:hidden}
	.sd-line i{display:block;height:100%;background:linear-gradient(90deg,#c9a35a,var(--clay,#c0706a));transform:scaleX(0);transform-origin:left;animation:sd-draw 1.3s cubic-bezier(.5,0,.2,1) .35s forwards}
	.sd-petals{position:absolute;inset:0;pointer-events:none}
	.sd-petals i{position:absolute;top:-6vh;left:var(--x);width:calc(13px*var(--s));height:calc(17px*var(--s));border-radius:80% 0 80% 0;background:linear-gradient(135deg,#f9cdd5,#e9899b);opacity:0;animation:sd-fall var(--t) ease-in var(--d) both}
	@keyframes sd-pop{from{opacity:0;transform:scale(.55) rotate(-24deg)}to{opacity:1;transform:none}}
	@keyframes sd-glow{from{opacity:0;transform:scale(.7)}to{opacity:.9;transform:scale(1)}}
	@keyframes sd-rise{from{opacity:0;transform:translateY(.55em)}to{opacity:1;transform:none}}
	@keyframes sd-draw{to{transform:scaleX(1)}}
	@keyframes sd-fall{0%{opacity:0;transform:translate(0,0) rotate(0)}12%{opacity:.95}50%{transform:translate(var(--w),55vh) rotate(150deg)}100%{opacity:.9;transform:translate(calc(var(--w)*-.6),112vh) rotate(320deg)}}
	/* no JS, or reduced motion: no splash at all */
	:global(html:not(.js)) .sd{display:none}
	@media (prefers-reduced-motion:reduce){.sd{display:none}}
</style>
