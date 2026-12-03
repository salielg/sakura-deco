/** Pointer-driven 3D tilt + moving highlight. Sets CSS vars --rx --ry --mx --my on the node. */
export function tilt(node: HTMLElement) {
	if (matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(hover: hover)').matches) return;
	const move = (e: PointerEvent) => {
		const r = node.getBoundingClientRect();
		const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
		node.style.setProperty('--rx', `${(-y * 7).toFixed(2)}deg`);
		node.style.setProperty('--ry', `${(x * 9).toFixed(2)}deg`);
		node.style.setProperty('--mx', `${((x + 0.5) * 100).toFixed(1)}%`);
		node.style.setProperty('--my', `${((y + 0.5) * 100).toFixed(1)}%`);
	};
	const leave = () => { node.style.setProperty('--rx', '0deg'); node.style.setProperty('--ry', '0deg'); };
	node.addEventListener('pointermove', move); node.addEventListener('pointerleave', leave);
	return { destroy() { node.removeEventListener('pointermove', move); node.removeEventListener('pointerleave', leave); } };
}
