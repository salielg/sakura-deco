<script lang="ts">
	import { onMount } from 'svelte';
	import { drawPetal } from '#lib/petal';
	// A one-off shower of petals after an order is sent: a dense wave from the top that thins out and is gone in ~5s.
	// The canvas is moved to <body>: the layout's page fade-in transform would trap position:fixed.
	let canvas = $state<HTMLCanvasElement>(null!);
	let done = $state(false);
	onMount(() => {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) { done = true; return; }
		document.body.append(canvas);
		const ctx = canvas.getContext('2d')!;
		const dpr = Math.min(devicePixelRatio || 1, 1.5);
		const w = innerWidth, h = innerHeight;
		canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		const cols = ['#e7a3a6', '#f1bcbd', '#f6d9d4', '#c0706a', '#f2b27a', '#ecc6ca'];
		const n = w < 700 ? 46 : 90;
		const ps = Array.from({ length: n }, (_, i) => ({
			x: Math.random() * w, y: -20 - Math.random() * h * 0.7, s: 6 + Math.random() * 9,
			r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.08, vy: 2.2 + Math.random() * 2.8,
			ph: Math.random() * 6.28, sw: 0.6 + Math.random() * 1.4, c: cols[i % cols.length]
		}));
		let raf = 0, t0 = performance.now();
		const life = 5200;
		const frame = (now: number) => {
			const t = now - t0;
			ctx.clearRect(0, 0, w, h);
			// Full strength for the first 3.4s, then fade the whole canvas out.
			ctx.globalAlpha = t < 3400 ? 0.9 : Math.max(0, 0.9 * (1 - (t - 3400) / (life - 3400)));
			for (const p of ps) {
				p.y += p.vy; p.x += Math.sin(t / 420 + p.ph) * p.sw; p.r += p.vr;
				if (p.y < h + 30) drawPetal(ctx, p.x, p.y, p.s, p.r, p.c);
			}
			if (t < life) raf = requestAnimationFrame(frame); else done = true;
		};
		raf = requestAnimationFrame(frame);
		return () => { cancelAnimationFrame(raf); canvas.remove(); };
	});
</script>

{#if !done}<canvas bind:this={canvas} class="burst-canvas" aria-hidden="true"></canvas>{/if}
