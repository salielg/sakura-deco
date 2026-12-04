<script lang="ts">
	import { page } from '$app/state';
	import { s } from '#lib/shopText';
</script>

<main class="nf"><span>{page.status}</span><h1>{s().nf}</h1><a class="btn-solid" href="/shop">{s().seeAll} <b>→</b></a><a class="see-all" href="/">{s().home}</a></main>
