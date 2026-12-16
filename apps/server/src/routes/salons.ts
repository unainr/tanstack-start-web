import { Hono } from "hono";
import { requireUser } from "../middleware/auth";
import { zValidator } from "@hono/zod-validator";
import { createSalonSchema } from "../schemas/salons-schema";
import { getDb } from "../db";
import { salons } from "../db/schema";
import { generateSlug } from "../lib/utils";
import { desc, eq } from "drizzle-orm";

const app = new Hono<{ Bindings: CloudflareBindings }>()
	.use(requireUser)

	.post("/", zValidator("json", createSalonSchema), async (c) => {
		const db = getDb(c.env.DATABASE_URL);
		const userId = c.get("userId");
		const {
			name,
			logo,
			description,
			address,
			phone,
			email,
			timezone,
			currency,
		} = c.req.valid("json");
		const slug = generateSlug(name);
		try {
			const [salon] = await db
				.insert(salons)
				.values({
					ownerClerkId: userId,
					name,
					slug,
					logo,
					description,
					address,
					phone,
					email,
					timezone,
					currency,
				})
				.returning();
			return c.json(salon);
		} catch (error) {
			return c.json({ error: "Failed to create salon" }, 500);
		}
	})
	.get("/", async (c) => {
		const db = getDb(c.env.DATABASE_URL);

		const rows = await db
			.select()
			.from(salons)
			.where(eq(salons.ownerClerkId, c.get("userId")))
			.orderBy(desc(salons.createdAt));
		return c.json(rows);
	});
export default app;
