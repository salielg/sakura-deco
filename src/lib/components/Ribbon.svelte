<script lang="ts">
	import { onMount } from 'svelte';
	import { lang } from '#lib/lang.svelte';
	import { frame } from '#lib/scroll';
	let track: HTMLDivElement;
	const keys = ['r1', 'r2', 'r3', 'r4'] as const;
	onMount(() => {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		let x = 0;
		const f = (_y: number, v: number) => {
			x -= 0.6 + Math.min(Math.abs(v) * 0.55, 16);
			const w = track.scrollWidth / 2;
			if (x <= -w) x += w;
			track.style.transform = `translate3d(${x}px,0,0) skewX(${Math.max(-9, Math.min(9, v * -0.3))}deg)`;
		};
		frame.add(f);
		return () => { frame.delete(f); };
	});
</script>

<div class="ribbon" aria-hidden="true">
	<div class="ribbon-track" bind:this={track}>
		{#each [0, 1, 2] as _}{#each keys as k}<span>{lang.t[k]}</span><i>✳</i>{/each}{/each}
	</div>
</div>
