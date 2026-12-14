import { Hono } from "hono";
import { cors } from "hono/cors";
import { clerkMiddleware } from "@clerk/hono";
import todo from "./routes/todo";
import { logger } from "hono/logger";
import chat from "./routes/chat";

const app = new Hono<{ Bindings: CloudflareBindings }>()
	.basePath("/api")
	.use(logger())
	.use("*", async (c, next) => {
		return cors({
			origin: c.env.WEB_URL,
			credentials: true,
		})(c, next);
	})
	.use("*", async (c, next) => {
		return clerkMiddleware({
			publishableKey: c.env.CLERK_PUBLISHABLE_KEY,
			secretKey: c.env.CLERK_SECRET_KEY,
		})(c, next);
	})
	.route("/todo", todo)
	.route('/chat',chat)

export default app;
export type AppType = typeof app;
