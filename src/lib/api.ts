export async function submit(payload: Record<string, unknown>): Promise<boolean> {
	try {
		const r = await fetch('/api/submit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) });
		return r.ok;
	} catch { return false; }
}
