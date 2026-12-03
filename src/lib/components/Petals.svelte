<script lang="ts">
	import { onMount } from 'svelte';
	let canvas: HTMLCanvasElement;
	type P = { x: number; y: number; s: number; r: number; vr: number; vy: number; ph: number; a: number; c: string };
	onMount(() => {
		const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
		const ctx = canvas.getContext('2d')!;
		const dpr = Math.min(devicePixelRatio || 1, 2);
		let w = 0, h = 0, raf = 0, wind = 0, t = 0, lastX = 0;
		const size = () => { w = innerWidth; h = innerHeight; canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
		size();
		const cols = ['#f3cfd4', '#ecc6ca', '#f8e1e3', '#e3a9b3'];
		const make = (first: boolean): P => ({ x: Math.random() * w, y: first ? Math.random() * h : -24, s: 5 + Math.random() * 9, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.022, vy: 0.25 + Math.random() * 0.55, ph: Math.random() * 6.28, a: 0.22 + Math.random() * 0.5, c: cols[(Math.random() * cols.length) | 0] });
		const ps = Array.from({ length: w < 700 ? 16 : 34 }, () => make(true));
		const petal = (p: P) => {
			ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.globalAlpha = p.a; ctx.fillStyle = p.c; const s = p.s;
			ctx.beginPath(); ctx.moveTo(0, -s); ctx.bezierCurveTo(s * 0.95, -s * 0.75, s * 0.75, s * 0.7, 0.12 * s, s); ctx.lineTo(0, s * 0.72); ctx.lineTo(-0.12 * s, s);
			ctx.bezierCurveTo(-s * 0.75, s * 0.7, -s * 0.95, -s * 0.75, 0, -s); ctx.fill(); ctx.restore();
		};
		const frame = () => {
			t += 0.016; ctx.clearRect(0, 0, w, h); wind *= 0.96;
			for (const p of ps) {
				p.y += p.vy; p.x += Math.sin(t * 0.9 + p.ph) * 0.45 + wind * (p.s / 10); p.r += p.vr;
				if (p.y > h + 24 || p.x < -40 || p.x > w + 40) Object.assign(p, make(false));
				petal(p);
			}
			raf = requestAnimationFrame(frame);
		};
		const onMove = (e: PointerEvent) => { wind = Math.max(-3, Math.min(3, wind + (e.clientX - lastX) * 0.03)); lastX = e.clientX; };
		const onVis = () => { cancelAnimationFrame(raf); if (!document.hidden && !reduce) frame(); };
		addEventListener('resize', size); addEventListener('pointermove', onMove); document.addEventListener('visibilitychange', onVis);
		if (reduce) ps.forEach(petal); else frame();
		return () => { cancelAnimationFrame(raf); removeEventListener('resize', size); removeEventListener('pointermove', onMove); document.removeEventListener('visibilitychange', onVis); };
	});
</script>

<canvas bind:this={canvas} aria-hidden="true" class="petals"></canvas>
