/** Posts to /api/submit. `ref` is the order number the server returns for orders (absent for contact/feedback). */
export async function send(payload: Record<string, unknown>): Promise<{ ok: boolean; ref?: string }> {
	try {
		const r = await fetch('/api/submit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) });
		if (!r.ok) return { ok: false };
		const d = (await r.json().catch(() => ({}))) as { ref?: unknown };
		return { ok: true, ref: typeof d.ref === 'string' ? d.ref : undefined };
	} catch { return { ok: false }; }
}
export async function submit(payload: Record<string, unknown>): Promise<boolean> {
	return (await send(payload)).ok;
}
