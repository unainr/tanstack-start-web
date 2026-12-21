// 31 characters: no 0/O/1/I/L, so a code is easy to read and say aloud
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export async function bookingCodeFor(secret: string, appointmentId: string) {
	const key = await crypto.subtle.importKey(
		"raw",
		new TextEncoder().encode(secret),
		{ name: "HMAC", hash: "SHA-256" },
		false,
		["sign"],
	);
	const sig = new Uint8Array(
		await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`booking-code:${appointmentId}`)),
	);
	return Array.from(sig.slice(0, 6), (b) => ALPHABET[b % ALPHABET.length]).join("");
}

// customers (or speech-to-text) may add spaces or dashes: "k7m-2pq"
export const normalizeCode = (raw: string) => raw.toUpperCase().replace(/[^A-Z0-9]/g, "");