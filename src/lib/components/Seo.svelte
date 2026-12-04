<script lang="ts">
	import { absolute, ogImage } from '#lib/og';
	// Link-preview tags (WhatsApp, Discord, Facebook, X, Google). Always English: a preview cannot know the reader's language.
	let { title, description, path, card, alt }: { title: string; description: string; path: string; card?: string; alt: string } = $props();
	const image = $derived(ogImage(card));
	const url = $derived(absolute(path));
</script>

<svelte:head>
	<meta name="description" content={description} />
	<link rel="canonical" href={url} />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="Sakura Déco" />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content={url} />
	<meta property="og:image" content={image} />
	<meta property="og:image:type" content="image/png" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content={alt} />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={image} />
	<meta name="twitter:image:alt" content={alt} />
</svelte:head>
