const fine = () => matchMedia('(hover:hover) and (pointer:fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Adds .is-visible when scrolled into view (waits for the intro to finish). */
export function reveal(node: HTMLElement) {
	let io: IntersectionObserver | undefined;
	const go = () => {
		io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { node.classList.add('is-visible'); io?.disconnect(); } }), { threshold: 0.12 });
		io.observe(node);
	};
	if (document.documentElement.classList.contains('app-ready')) go(); else addEventListener('app-ready', go, { once: true });
	return { destroy() { io?.disconnect(); removeEventListener('app-ready', go); } };
}

/** Pointer tilt: sets --tilt-x / --tilt-y on the node (or on a child selected by `target`). */
export function tilt(node: HTMLElement, opts: { amount?: number; target?: string } = {}) {
	if (!fine()) return;
	const amount = opts.amount ?? 3;
	const el = () => (opts.target ? node.querySelector<HTMLElement>(opts.target) : node);
	const move = (e: PointerEvent) => {
		const t = el(); if (!t) return;
		const r = t.getBoundingClientRect();
		t.style.setProperty('--tilt-x', `${((e.clientX - r.left) / r.width - 0.5) * amount}deg`);
		t.style.setProperty('--tilt-y', `${((e.clientY - r.top) / r.height - 0.5) * -amount}deg`);
	};
	const leave = () => { const t = el(); t?.style.removeProperty('--tilt-x'); t?.style.removeProperty('--tilt-y'); };
	node.addEventListener('pointermove', move); node.addEventListener('pointerleave', leave);
	return { destroy() { node.removeEventListener('pointermove', move); node.removeEventListener('pointerleave', leave); } };
}

/** Magnetic pull toward the pointer (CSS reads --mag-x / --mag-y). */
export function magnetic(node: HTMLElement) {
	if (!fine()) return;
	const move = (e: PointerEvent) => {
		const r = node.getBoundingClientRect();
		const x = (e.clientX - (r.left + r.width / 2)) * 0.12, y = (e.clientY - (r.top + r.height / 2)) * 0.12;
		node.style.setProperty('--mag-x', `${Math.max(-6, Math.min(6, x))}px`);
		node.style.setProperty('--mag-y', `${Math.max(-6, Math.min(6, y))}px`);
	};
	const leave = () => { node.style.removeProperty('--mag-x'); node.style.removeProperty('--mag-y'); };
	node.addEventListener('pointermove', move); node.addEventListener('pointerleave', leave);
	return { destroy() { node.removeEventListener('pointermove', move); node.removeEventListener('pointerleave', leave); } };
}

/** Splits text into words that rise in one by one when the node scrolls into view. */
export function words(node: HTMLElement) {
	if (!node.querySelector('.w')) {
		let i = 0;
		const walk = (n: Node) => {
			[...n.childNodes].forEach((c) => {
				if (c.nodeType === 3 && c.textContent?.trim()) {
					const f = document.createDocumentFragment();
					c.textContent.split(/(\s+)/).forEach((tok) => {
						if (!tok.trim()) { f.append(tok); return; }
						const w = document.createElement('span'); w.className = 'w';
						const in_ = document.createElement('span'); in_.textContent = tok; in_.style.setProperty('--i', String(i++));
						w.append(in_); f.append(w);
					});
					c.replaceWith(f);
				} else if (c.nodeType === 1 && (c as Element).tagName !== 'BR') walk(c);
			});
		};
		walk(node);
	}
	return reveal(node);
}

/** Product gallery: mouse tilt + moving shine + magnifier lens, touch swipe. CSS reads --rx/--ry/--mx/--my/--lx/--ly/--sw/--sh and `.lens-on`. */
export function gallery(node: HTMLElement, opts: { lens: boolean; onswipe: (d: 1 | -1) => void }) {
	let o = opts, sx = 0, sy = 0;
	const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
	const set = (k: string, v: string) => node.style.setProperty(k, v);
	const move = (e: PointerEvent) => {
		if (e.pointerType !== 'mouse') return;
		const r = node.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
		set('--sw', String(r.width)); set('--sh', String(r.height)); set('--lx', String(x)); set('--ly', String(y));
		set('--mx', `${(x / r.width) * 100}%`); set('--my', `${(y / r.height) * 100}%`);
		if (!calm) { set('--ry', `${(x / r.width - 0.5) * 7}deg`); set('--rx', `${(y / r.height - 0.5) * -7}deg`); }
		node.classList.toggle('lens-on', o.lens);
	};
	const leave = () => { node.classList.remove('lens-on'); ['--rx', '--ry', '--mx', '--my'].forEach((k) => node.style.removeProperty(k)); };
	const down = (e: PointerEvent) => { if (e.pointerType !== 'mouse') { sx = e.clientX; sy = e.clientY; } };
	const up = (e: PointerEvent) => {
		if (e.pointerType === 'mouse') return;
		const dx = e.clientX - sx, dy = e.clientY - sy;
		if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) o.onswipe(((dx < 0) !== (getComputedStyle(node).direction === 'rtl') ? 1 : -1) as 1 | -1);
	};
	node.addEventListener('pointermove', move); node.addEventListener('pointerleave', leave);
	node.addEventListener('pointerdown', down); node.addEventListener('pointerup', up);
	return {
		update(n: typeof opts) { o = n; if (!n.lens) node.classList.remove('lens-on'); },
		destroy() { node.removeEventListener('pointermove', move); node.removeEventListener('pointerleave', leave); node.removeEventListener('pointerdown', down); node.removeEventListener('pointerup', up); }
	};
}
