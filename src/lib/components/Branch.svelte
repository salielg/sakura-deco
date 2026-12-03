<script lang="ts">
	import { onMount } from 'svelte';
	import { frame } from '#lib/scroll';
	let el: SVGSVGElement;
	const flowers: [number, number, number][] = [[236, 132, 0.08], [340, 124, 0.2], [462, 152, 0.32], [560, 156, 0.44], [736, 122, 0.58], [905, 58, 0.74], [985, 82, 0.9]];
	onMount(() => {
		const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (reduce) { el.style.setProperty('--draw', '1'); return; }
		const f = () => {
			const r = el.getBoundingClientRect();
			const p = (innerHeight * 0.95 - r.top) / (innerHeight * 0.6);
			el.style.setProperty('--draw', Math.max(0, Math.min(1, p)).toFixed(3));
		};
		frame.add(f);
		return () => { frame.delete(f); };
	});
</script>

<svg bind:this={el} class="branch" viewBox="0 0 1000 200" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
	<g fill="none" stroke="#aa9364" stroke-width="2.2" stroke-linecap="round">
		<path pathLength="1" d="M-10 150 C 120 172, 220 108, 340 125 S 520 172, 640 110 S 820 58, 1010 80" />
		<path pathLength="1" style="--s:.18" d="M340 125 C 370 150, 420 164, 462 152" />
		<path pathLength="1" style="--s:.45" d="M640 110 C 665 130, 705 136, 735 122" />
		<path pathLength="1" style="--s:.68" d="M820 68 C 850 50, 880 46, 905 58" />
	</g>
	{#each flowers as [x, y, t]}
		<g transform="translate({x} {y})">
			<g class="fl" style="--t:{t}">
				{#each [0, 1, 2, 3, 4] as i}<ellipse cx="0" cy="-11" rx="8" ry="13" transform="rotate({i * 72})" fill="#e8b4ba" stroke="#c4818b" stroke-width=".7" />{/each}
				<circle r="3.4" fill="#aa9364" />
			</g>
		</g>
	{/each}
</svg>
