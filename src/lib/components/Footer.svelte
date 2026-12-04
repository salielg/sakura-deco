<script lang="ts">
	import { lang } from '#lib/lang.svelte';
	import { catalog } from '#lib/catalog';
	import { reveal } from '#lib/actions';
	import { s } from '#lib/shopText';
	const wa = `https://wa.me/${catalog.shop.whatsapp.replace(/\D/g, '')}`;
</script>

<footer class="foot rv" use:reveal>
	<div class="foot-main">
		<div class="foot-brand">
			<img src="/logo.webp" alt="Sakura Déco" />
			<p>{@html lang.t.footerNote}</p>
			{#if catalog.shop.showWhatsapp}<a class="btn-solid light" href={wa} target="_blank" rel="noopener">{s().ask} <b>→</b></a>{/if}
		</div>
		<nav class="foot-col" aria-label="Shop">
			<h4>{s().shop}</h4>
			<a href="/shop">{s().seeAll}</a>
			{#each catalog.categories as c}<a href="/shop?cat={c.id}">{lang.tr(c)}</a>{/each}
		</nav>
		<nav class="foot-col" aria-label="Info">
			<h4>Sakura Déco</h4>
			<a href="/#story">{lang.t.navStory}</a>
			<a href="/contact">{lang.t.navContact}</a>
			{#if catalog.shop.instagram}<a href={catalog.shop.instagram} target="_blank" rel="noopener">Instagram</a>{/if}
		</nav>
	</div>
	<div class="foot-word" aria-hidden="true">SAKURA DÉCO</div>
	<div class="foot-bottom"><span>© {new Date().getFullYear()} Sakura Déco</span><span>{lang.t.footMid}</span><a href="#top">{lang.t.footTop}</a></div>
</footer>
