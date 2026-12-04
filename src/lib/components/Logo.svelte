<script lang="ts">
	// Sakura Déco mark: a cherry blossom on a dark cocoa disc with a thin gold ring.
	// Alive: the petals breathe, the flower turns very slowly, the stamens twinkle,
	// it opens a little on hover, and a petal drifts away now and then.
	// `id` keeps the gradient ids unique when the logo is on the page twice (nav + drawer).
	let { size = 46, id = 'n', drift = true }: { size?: number; id?: string; drift?: boolean } = $props();
	const petal = 'M50 52C39 44 36 28 41.5 17.5L50 23.5L58.5 17.5C64 28 61 44 50 52Z';
	const st = [0, 1, 2, 3, 4].map((i) => {
		const a = ((36 + i * 72) * Math.PI) / 180;
		return { x: 50 + Math.sin(a) * 10.5, y: 50 - Math.cos(a) * 10.5, d: i * 0.5 };
	});
</script>

<span class="lg" style="--s:{size}px" aria-hidden="true">
	<svg viewBox="0 0 100 100" width={size} height={size}>
		<defs>
			<radialGradient id="lgbg-{id}" cx="32%" cy="26%" r="95%"><stop offset="0" stop-color="#65534a" /><stop offset="1" stop-color="#2b2220" /></radialGradient>
			<radialGradient id="lgp-{id}" cx="50%" cy="100%" r="105%"><stop offset="0" stop-color="#e48597" /><stop offset=".55" stop-color="#f5bcc6" /><stop offset="1" stop-color="#fdeaec" /></radialGradient>
			<radialGradient id="lgc-{id}" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#f3dc9e" /><stop offset="1" stop-color="#b08d4f" /></radialGradient>
		</defs>
		<circle cx="50" cy="50" r="49" fill="url(#lgbg-{id})" />
		<circle cx="50" cy="50" r="45" fill="none" stroke="#c9a35a" stroke-width="1.1" opacity=".85" />
		<circle cx="50" cy="50" r="42.2" fill="none" stroke="#c9a35a" stroke-width=".4" opacity=".4" />
		<g transform="translate(50 50) scale(1.12) translate(-50 -50)"><g class="bloom">
			<g class="open">
				{#each [0, 1, 2, 3, 4] as i}
					<g transform="rotate({i * 72} 50 50)"><g class="pt" style="--d:{i * 0.4}s"><path d={petal} fill="url(#lgp-{id})" /><path d="M50 49V31" stroke="#d3718a" stroke-width=".8" stroke-linecap="round" opacity=".4" /></g></g>
				{/each}
				{#each st as p}<line x1="50" y1="50" x2={p.x} y2={p.y} stroke="#e8c97f" stroke-width="1" stroke-linecap="round" /><circle class="tw" cx={p.x} cy={p.y} r="1.9" fill="#f7e6ae" style="--d:{p.d}s" />{/each}
				<circle cx="50" cy="50" r="5.2" fill="url(#lgc-{id})" />
			</g>
		</g></g>
		<ellipse cx="34" cy="22" rx="20" ry="9" fill="#fff" opacity=".07" transform="rotate(-28 34 22)" />
	</svg>
	{#if drift}<svg class="fall" viewBox="0 0 20 20"><path d="M10 16C5 12 4 6 6.2 2.5L10 5L13.8 2.5C16 6 15 12 10 16Z" fill="#f4b4c0" /></svg>{/if}
</span>

<style>
	.lg{position:relative;display:inline-block;width:var(--s);height:var(--s);flex:none;border-radius:50%;box-shadow:0 0 0 3px #fff8ef,0 5px 16px -6px #3a2a26b0;transition:transform .7s cubic-bezier(.2,.8,.2,1),box-shadow .5s}
	.lg svg:first-child{display:block;border-radius:50%}
	.bloom{transform-origin:50px 50px;animation:lg-spin 70s linear infinite}
	.open{transform-origin:50px 50px;transition:transform .8s cubic-bezier(.3,1.5,.4,1)}
	.pt{transform-origin:50px 50px;animation:lg-breathe 5s ease-in-out infinite;animation-delay:var(--d)}
	.tw{animation:lg-tw 3.4s ease-in-out infinite;animation-delay:var(--d)}
	:global(.nv-logo:hover) .lg{transform:scale(1.06);box-shadow:0 0 0 3px #fff8ef,0 0 0 6px #f6d3d6a6,0 6px 20px -6px #b66d68a0}
	:global(.nv-logo:hover) .open{transform:rotate(36deg) scale(1.1)}
	.fall{position:absolute;width:calc(var(--s) * .26);height:calc(var(--s) * .26);right:2%;top:14%;opacity:0;pointer-events:none;animation:lg-fall 12s ease-in-out 2.5s infinite;z-index:2}
	@keyframes lg-spin{to{transform:rotate(360deg)}}
	@keyframes lg-breathe{0%,100%{transform:scale(.95)}50%{transform:scale(1.06)}}
	@keyframes lg-tw{0%,100%{opacity:.35}50%{opacity:1}}
	@keyframes lg-fall{
		0%{opacity:0;transform:translate(0,0) rotate(0)}
		4%{opacity:.95}
		14%{transform:translate(9px,10px) rotate(60deg)}
		26%{transform:translate(1px,22px) rotate(140deg)}
		36%{opacity:.8;transform:translate(12px,34px) rotate(215deg)}
		42%,100%{opacity:0;transform:translate(7px,44px) rotate(270deg)}
	}
	@media (prefers-reduced-motion:reduce){.bloom,.pt,.tw,.fall{animation:none}.fall{display:none}.lg,.open{transition:none}}
</style>
