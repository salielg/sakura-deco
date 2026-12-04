<script lang="ts">
	import '../app.css';
	import '../extra.css';
	import '../shop.css';
	import '../home.css';
	import '../life.css';
	import { onMount } from 'svelte';
	import { afterNavigate } from '$app/navigation';
	import { lang } from '#lib/lang.svelte';
	import { startScroll, frame } from '#lib/scroll';
	import Petals from '#lib/components/Petals.svelte';
	import Header from '#lib/components/Header.svelte';
	import Footer from '#lib/components/Footer.svelte';
	let { children } = $props();
	let progress: HTMLElement;
	onMount(() => {
		lang.load();
		document.documentElement.classList.add('app-ready');
		dispatchEvent(new Event('app-ready'));
		const stop = startScroll();
		const bar = (y: number) => { const max = document.documentElement.scrollHeight - innerHeight; progress.style.width = `${max > 0 ? (y / max) * 100 : 0}%`; };
		frame.add(bar);
		return () => { stop(); frame.delete(bar); };
	});
	$effect(() => { document.documentElement.lang = lang.code; document.documentElement.dir = lang.dir; });
	afterNavigate((n) => { if (n.type !== 'popstate') scrollTo({ top: 0, behavior: 'instant' }); });
</script>

<div id="top"></div>
<div class="reading-progress" aria-hidden="true"><i bind:this={progress}></i></div>
<Petals />
<Header />
{@render children()}
<Footer />
