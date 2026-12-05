<script lang="ts">
	// Themed dropdown: replaces the browser's native picker (which ignores the shop's colours, dark on some phones).
	// Desktop: a small list under the field (flips up near the bottom of the screen). Phone: a bottom sheet.
	// A hidden native <select> stays in the form so `required` validation and its message still work.
	import { fold } from '#lib/cities';
	// `searchable` adds a search box at the top of the list (matches `label` and the optional `search` text, ignoring accents and Arabic letter variants).
	let { value = $bindable(''), options, placeholder = '', required = false, title = '', pill = false, searchable = false, searchPh = '', empty = '' }: {
		value?: string; options: { value: string; label: string; search?: string }[]; placeholder?: string; required?: boolean; title?: string; pill?: boolean; searchable?: boolean; searchPh?: string; empty?: string;
	} = $props();
	const id = `sel-${Math.random().toString(36).slice(2, 9)}`;
	let btn: HTMLButtonElement, pop: HTMLElement, box = $state<HTMLInputElement>(), isOpen = $state(false), q = $state('');
	const shown = $derived.by(() => {
		const k = fold(q);
		return !searchable || !k ? options : options.filter((o) => fold(`${o.label} ${o.search ?? ''}`).includes(k));
	});
	const current = $derived(options.find((o) => o.value === value));
	const sheet = () => matchMedia('(max-width: 640px)').matches;

	function place() {
		if (sheet()) { pop.style.cssText = ''; return; }
		const r = btn.getBoundingClientRect();
		const h = searchable ? 360 : Math.min(options.length * 46 + 14, 320);
		const up = innerHeight - r.bottom < h + 16 && r.top > innerHeight - r.bottom;
		const w = pill ? Math.max(r.width, 230) : r.width;
		const left = lang_rtl() ? Math.max(8, r.right - w) : Math.min(r.left, innerWidth - w - 8);
		pop.style.cssText = `left:${left}px;width:${w}px;${up ? `bottom:${innerHeight - r.top + 6}px;top:auto` : `top:${r.bottom + 6}px;bottom:auto`}`;
	}
	const lang_rtl = () => getComputedStyle(btn).direction === 'rtl';
	function ontoggle(e: Event) {
		isOpen = (e as ToggleEvent).newState === 'open';
		if (!isOpen) { q = ''; return; }
		place();
		if (searchable) { box?.focus({ preventScroll: true }); pop.querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'center' }); return; }
		(pop.querySelector<HTMLElement>('[aria-selected=true]') ?? pop.querySelector<HTMLElement>('[role=option]'))?.focus();
	}
	function choose(v: string) { value = v; pop.hidePopover(); btn.focus(); }
	function keys(e: KeyboardEvent) {
		const items = [...pop.querySelectorAll<HTMLElement>('[role=option]')], i = items.indexOf(document.activeElement as HTMLElement);
		if (e.target === box && e.key === 'Enter') { e.preventDefault(); if (shown.length) choose(shown[0].value); return; }
		if (e.key === 'ArrowUp' && i <= 0 && searchable) { e.preventDefault(); box?.focus(); return; }
		if (e.key === 'ArrowDown') { e.preventDefault(); items[Math.min(items.length - 1, i + 1)]?.focus(); }
		else if (e.key === 'ArrowUp') { e.preventDefault(); items[Math.max(0, i - 1)]?.focus(); }
		else if (e.key === 'Home') { e.preventDefault(); items[0]?.focus(); }
		else if (e.key === 'End') { e.preventDefault(); items[items.length - 1]?.focus(); }
	}
	const onresize = () => { if (isOpen) place(); };
</script>

<svelte:window {onresize} />
<div class="sel" class:pill>
	<button type="button" class="sel-btn" class:empty={!current} popovertarget={id} aria-haspopup="listbox" aria-expanded={isOpen} bind:this={btn}>
		<span>{current?.label ?? placeholder}</span>
		<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
	</button>
	<select bind:value {required} tabindex="-1" aria-hidden="true" class="sel-native">
		{#if placeholder}<option value="" disabled>{placeholder}</option>{/if}
		{#each options as o (o.value)}<option value={o.value}>{o.label}</option>{/each}
	</select>
	<div class="sel-pop" popover="auto" {id} role="listbox" tabindex="-1" aria-label={title || placeholder} bind:this={pop} {ontoggle} onkeydown={keys}>
		{#if title || placeholder}<div class="sel-title" aria-hidden="true">{title || placeholder}</div>{/if}
		{#if searchable}<div class="sel-find"><input bind:this={box} bind:value={q} type="search" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" placeholder={searchPh} aria-label={searchPh || title || placeholder} /></div>{/if}
		{#each shown as o (o.value)}
			<button type="button" role="option" class="sel-opt" aria-selected={o.value === value} onclick={() => choose(o.value)}>
				<span>{o.label}</span>
				<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
			</button>
		{/each}
		{#if searchable && !shown.length}<p class="sel-none">{empty}</p>{/if}
	</div>
</div>
