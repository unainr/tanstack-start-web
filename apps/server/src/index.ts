import { Hono } from "hono";
import { cors } from "hono/cors";
import { clerkMiddleware } from "@clerk/hono";
import todo from "./routes/todo";
import { logger } from "hono/logger";
import salons from "./routes/salons";
import uploadimage from "./routes/uploadimage";
import staff from "./routes/staff";
import services from "./routes/services";
import timeSlots from "./routes/time-slots";

import publicRoutes from "./routes/public";
import appointments from "./routes/appointments";
import voice from "./routes/voice";
import billing from "./routes/billing";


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
	.route("/upload", uploadimage)
	.route("/todo", todo)
	.route("/salons",salons)
	.route("/staff",staff)
	.route("/services",services)
	.route("/time-slots",timeSlots)
	.route("/public", publicRoutes)
	.route("/appointments",appointments)
	.route("/voice",voice)
	.route("/billing",billing)

export default app;
export type AppType = typeof app;
