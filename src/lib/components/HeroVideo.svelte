<script lang="ts">
	import { onMount } from 'svelte';
	import { catalog } from '#lib/catalog';
	const { youtube: yt, video: file } = catalog.hero;
	let mode = $state<'none' | 'file' | 'yt'>('none');
	let ready = $state(false);
	onMount(() => {
		const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
		if (matchMedia('(prefers-reduced-motion: reduce)').matches || nav.connection?.saveData || innerWidth < 700) return;
		const wait = document.body.classList.contains('intro-active') ? 3000 : 400;
		const t = setTimeout(() => { mode = file ? 'file' : yt ? 'yt' : 'none'; }, wait);
		return () => clearTimeout(t);
	});
	const src = `https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&mute=1&controls=0&loop=1&playlist=${yt}&playsinline=1&modestbranding=1&rel=0&disablekb=1&iv_load_policy=3&fs=0`;
</script>

<div class="hero-video" class:ready aria-hidden="true">
	{#if mode === 'file'}
		<video src={file} autoplay muted loop playsinline preload="auto" oncanplay={() => (ready = true)}></video>
	{:else if mode === 'yt'}
		<iframe title="" {src} allow="autoplay; encrypted-media" tabindex="-1" referrerpolicy="strict-origin-when-cross-origin" onload={() => setTimeout(() => (ready = true), 2400)}></iframe>
	{/if}
</div>
