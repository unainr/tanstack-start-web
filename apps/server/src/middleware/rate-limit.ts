import { createMiddleware } from "hono/factory";

type LimiterName = "CHAT_LIMITER" | "PUBLIC_LIMITER";

export const rateLimit = (name: LimiterName) =>
	createMiddleware<{ Bindings: CloudflareBindings }>(async (c, next) => {
		const ip = c.req.header("cf-connecting-ip") ?? "local";
		// one counter per visitor per route (the path includes the salon slug)
		const { success } = await c.env[name].limit({ key: `${ip}:${c.req.path}` });

		if (!success) {
			return c.json({ error: "Too many requests. Please wait a minute and try again." }, 429);
		}
		await next();
	});