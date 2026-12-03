/** One shared requestAnimationFrame loop for everything that reacts to scroll. */
type Frame = (y: number, velocity: number) => void;
export const frame = new Set<Frame>();

export function startScroll() {
	const root = document.documentElement;
	let y = scrollY, vel = 0, raf = 0;
	const loop = () => {
		const ny = scrollY;
		vel += (ny - y - vel) * 0.18;
		if (ny !== y) {
			const max = root.scrollHeight - innerHeight;
			root.style.setProperty('--sy', ny.toFixed(0));
			root.style.setProperty('--p', (max > 0 ? ny / max : 0).toFixed(4));
		}
		y = ny;
		frame.forEach((f) => f(ny, vel));
		raf = requestAnimationFrame(loop);
	};
	raf = requestAnimationFrame(loop);
	const vis = () => { cancelAnimationFrame(raf); if (!document.hidden) raf = requestAnimationFrame(loop); };
	document.addEventListener('visibilitychange', vis);
	return () => { cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', vis); };
}
