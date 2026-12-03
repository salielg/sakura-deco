<script lang="ts">
	import { lang } from '#lib/lang.svelte';
	import { reveal } from '#lib/actions';
</script>

<footer class="site-footer" use:reveal>
	<div class="footer-top">
		<img class="footer-logo" src="/logo.png" alt="Sakura Déco" />
		<span class="footer-note">{@html lang.t.footerNote}</span>
		<div class="footer-contact"><span>{lang.t.footMade}</span><a href="/contact">{lang.t.sayHello}</a></div>
	</div>
	<div class="footer-bottom"><span>© SAKURA DÉCO {new Date().getFullYear()}</span><span>{lang.t.footMid}</span><a href="#top">{lang.t.footTop}</a></div>
</footer>
