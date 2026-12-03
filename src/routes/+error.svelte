<script lang="ts">
	import { page } from '$app/state';
	import { lang } from '#lib/lang.svelte';
</script>

<main class="product-main" style="text-align:center;padding-block:6rem"><h1 style="font:400 8rem var(--font-display)">{page.status}</h1><p>{lang.t.notFound}</p><p><a class="text-link" href="/">{lang.t.browse}</a></p></main>
