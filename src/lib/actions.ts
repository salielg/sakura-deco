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
