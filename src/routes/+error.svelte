<script lang="ts">
	import { page } from '$app/state';
	import { lang } from '#lib/lang.svelte';
</script>
<div class="err-page"><h1 class="foil">{page.status}</h1><p>{lang.t.nf}</p><p><a href="/">{lang.t.back}</a></p></div>
