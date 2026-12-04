// One cherry-blossom petal, shared by the ambient Petals canvas and the order-success burst.
export function drawPetal(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, r: number, color: string) {
	ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.fillStyle = color;
	ctx.beginPath(); ctx.moveTo(0, -s); ctx.bezierCurveTo(s * 0.95, -s * 0.75, s * 0.75, s * 0.7, 0.14 * s, s); ctx.lineTo(0, s * 0.7); ctx.lineTo(-0.14 * s, s);
	ctx.bezierCurveTo(-s * 0.75, s * 0.7, -s * 0.95, -s * 0.75, 0, -s); ctx.fill(); ctx.restore();
}
