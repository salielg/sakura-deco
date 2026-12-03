<script lang="ts">
	import { onMount } from 'svelte';
	import { lang } from '#lib/lang.svelte';
	let dot: HTMLDivElement;
	onMount(() => {
		if (!matchMedia('(hover:hover) and (pointer:fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		const move = (e: PointerEvent) => { dot.style.left = `${e.clientX}px`; dot.style.top = `${e.clientY}px`; };
		const over = (e: Event) => {
			const t = e.target instanceof Element ? e.target.closest('a,button') : null;
			dot.classList.toggle('is-hover', !!t); dot.classList.toggle('is-view', !!t?.closest('.product-card-link'));
		};
		addEventListener('pointermove', move, { passive: true }); document.addEventListener('pointerover', over);
		return () => { removeEventListener('pointermove', move); document.removeEventListener('pointerover', over); };
	});
</script>

<div class="cursor-dot" bind:this={dot} data-label={lang.t.view} aria-hidden="true"></div>
