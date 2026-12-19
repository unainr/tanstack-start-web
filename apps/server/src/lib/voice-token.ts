const enc = new TextEncoder();

const toB64Url = (buf: ArrayBuffer | Uint8Array) =>
	btoa(String.fromCharCode(...new Uint8Array(buf)))
		.replace(/\+/g, "-")
		.replace(/\//g, "_")
		.replace(/=+$/, "");

const fromB64Url = (s: string) =>
	Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

const hmacKey = (secret: string) =>
	crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, [
		"sign",
		"verify",
	]);

export type VoiceClaims = { sid: string; salonId: string };

// signed, expiring token: tells our webhook which salon + session a Vapi call belongs to
export async function signVoiceToken(secret: string, claims: VoiceClaims, ttlSec = 1800) {
	const payload = toB64Url(
		enc.encode(JSON.stringify({ ...claims, exp: Math.floor(Date.now() / 1000) + ttlSec })),
	);
	const sig = await crypto.subtle.sign("HMAC", await hmacKey(secret), enc.encode(payload));
	return `${payload}.${toB64Url(sig)}`;
}

export async function verifyVoiceToken(secret: string, token: string): Promise<VoiceClaims | null> {
	try {
		const [payload, sig] = token.split(".");
		if (!payload || !sig) return null;
		const ok = await crypto.subtle.verify(
			"HMAC",
			await hmacKey(secret),
			fromB64Url(sig),
			enc.encode(payload),
		);
		if (!ok) return null;
		const data = JSON.parse(new TextDecoder().decode(fromB64Url(payload)));
		if (typeof data.exp !== "number" || data.exp < Math.floor(Date.now() / 1000)) return null;
		return { sid: data.sid, salonId: data.salonId };
	} catch {
		return null;
	}
}