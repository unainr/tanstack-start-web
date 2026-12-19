import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { requireUser } from "../middleware/auth";
import { createProCheckout, hasProPlan } from "../lib/polar";

const app = new Hono<{ Bindings: CloudflareBindings }>()
	.use(requireUser)

	// GET /billing/status: does this user have Pro?
	.get("/status", async (c) => {
		// never let the browser or a proxy reuse an old answer
		c.header("Cache-Control", "no-store");
		try {
			return c.json({ pro: await hasProPlan(c.env, c.get("userId")) });
		} catch (error) {
			console.error("billing status failed", error);
			return c.json({ error: "Couldn't check your plan right now." }, 502);
		}
	})

	// POST /billing/checkout: start a Pro checkout, returns the Polar URL
	.post(
		"/checkout",
		zValidator("json", z.object({ salonId: z.string().min(1) })),
		async (c) => {
			const { salonId } = c.req.valid("json");
			const successUrl = `${c.env.WEB_URL}/salons/receptionist?salonId=${encodeURIComponent(salonId)}&upgraded=1`;
			try {
				const url = await createProCheckout(c.env, {
					userId: c.get("userId"),
					successUrl,
				});
				return c.json({ url });
			} catch (error) {
				console.error("checkout failed", error);
				return c.json({ error: "Couldn't start checkout. Please try again." }, 502);
			}
		},
	);

export default app;