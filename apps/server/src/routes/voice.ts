import { Hono } from "hono";
import { and, eq } from "drizzle-orm";
import { getDb } from "../db";
import { chatSessions, salons } from "../db/schema";
import { verifyVoiceToken } from "../lib/voice-token";
import { createToolHandlers, toolSchemas, type ToolName } from "../tools/tools";

type VapiToolCall = {
	id: string;
	function?: { name?: string; arguments?: unknown };
};

const app = new Hono<{ Bindings: CloudflareBindings }>()

	// POST /voice/tools: called by Vapi whenever the assistant uses a tool
	.post("/tools", async (c) => {
		const token = (c.req.header("authorization") ?? "").replace(/^Bearer\s+/i, "");
		const claims = await verifyVoiceToken(c.env.VOICE_TOKEN_SECRET, token);
		if (!claims) return c.json({ error: "Unauthorized" }, 401);

		const body = (await c.req.json().catch(() => null)) as {
			message?: { type?: string; toolCallList?: VapiToolCall[] };
		} | null;
		const message = body?.message;
		if (message?.type !== "tool-calls" || !message.toolCallList) {
			return c.json({ received: true });
		}

		const db = getDb(c.env.DATABASE_URL);

		// the token alone isn't enough: the salon must still be live in voice mode
		const [salon] = await db
			.select({
				id: salons.id,
				timezone: salons.timezone,
				currency: salons.currency,
				agentMode: salons.agentMode,
				isPublished: salons.isPublished,
			})
			.from(salons)
			.where(eq(salons.id, claims.salonId));
		const [session] = await db
			.select({ id: chatSessions.id })
			.from(chatSessions)
			.where(and(eq(chatSessions.id, claims.sid), eq(chatSessions.salonId, claims.salonId)));

		const available = salon && session && salon.isPublished && salon.agentMode === "voice";

		const handlers = available
			? createToolHandlers({
					db,
					salonId: salon.id,
					timezone: salon.timezone,
					currency: salon.currency,
					sessionId: session.id,
					bookingSecret: c.env.VOICE_TOKEN_SECRET,   // NEW

				})
			: null;

		// Vapi wants HTTP 200 + one result per tool call, result as a flat string
		const results = await Promise.all(
			message.toolCallList.map(async (call) => {
				const name = call.function?.name as ToolName | undefined;
				if (!handlers || !name || !(name in toolSchemas)) {
					return { toolCallId: call.id, error: "This tool is not available." };
				}
				try {
					const rawArgs =
						typeof call.function?.arguments === "string"
							? JSON.parse(call.function.arguments)
							: (call.function?.arguments ?? {});
					const parsed = toolSchemas[name].safeParse(rawArgs);
					if (!parsed.success) {
						return {
							toolCallId: call.id,
							result: JSON.stringify({ error: "Invalid input. Check the details and try again." }),
						};
					}
					const out = await handlers[name](parsed.data as never);
					return { toolCallId: call.id, result: JSON.stringify(out) };
				} catch (error) {
					console.error("voice tool failed", name, error);
					return { toolCallId: call.id, error: "Something went wrong running that tool." };
				}
			}),
		);

		return c.json({ results });
	});

export default app;