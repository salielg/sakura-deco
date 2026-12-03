<script lang="ts">
	import { onMount } from 'svelte';
	let canvas: HTMLCanvasElement;
	type P = { x: number; y: number; s: number; r: number; vr: number; vy: number; ph: number; c: string };
	onMount(() => {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		const ctx = canvas.getContext('2d')!;
		const dpr = Math.min(devicePixelRatio || 1, 1.5);
		let w = 0, h = 0, raf = 0, wind = 0, t = 0, lastX = 0;
		const size = () => { w = innerWidth; h = innerHeight; canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
		size();
		const cols = ['rgba(182,109,104,.38)', 'rgba(214,142,146,.42)', 'rgba(236,186,184,.6)', 'rgba(170,147,100,.3)'];
		const make = (first: boolean): P => ({ x: Math.random() * w, y: first ? Math.random() * h : -24, s: 4 + Math.random() * 7, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.024, vy: 0.3 + Math.random() * 0.6, ph: Math.random() * 6.28, c: cols[(Math.random() * cols.length) | 0] });
		const ps = Array.from({ length: w < 700 ? 10 : 24 }, () => make(true));
		const petal = (p: P) => {
			const s = p.s;
			ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
			ctx.beginPath(); ctx.moveTo(0, -s); ctx.bezierCurveTo(s * 0.95, -s * 0.75, s * 0.75, s * 0.7, 0.14 * s, s); ctx.lineTo(0, s * 0.7); ctx.lineTo(-0.14 * s, s);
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
		const move = (e: PointerEvent) => { wind = Math.max(-3, Math.min(3, wind + (e.clientX - lastX) * 0.03)); lastX = e.clientX; };
		const vis = () => { cancelAnimationFrame(raf); if (!document.hidden) frame(); };
		addEventListener('resize', size); addEventListener('pointermove', move); document.addEventListener('visibilitychange', vis);
		frame();
		return () => { cancelAnimationFrame(raf); removeEventListener('resize', size); removeEventListener('pointermove', move); document.removeEventListener('visibilitychange', vis); };
	});
</script>

<canvas bind:this={canvas} class="petal-canvas" aria-hidden="true"></canvas>
