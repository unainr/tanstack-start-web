import { Hono } from "hono";

import { getDb } from "../db";
import { requireUser } from "../middleware/auth";

import { zValidator } from "@hono/zod-validator";
import z from "zod";
import { todos } from "../db/schema";
import { and, eq } from "drizzle-orm";

const schema = z.object({
	title: z.string(),
});

const app = new Hono<{ Bindings: CloudflareBindings }>()

	.use(requireUser)

	.post("/", zValidator("json", schema), async (c) => {
		const db = getDb(c.env.DATABASE_URL);
		const userId = c.get("userId");
		const { title } = c.req.valid("json");
		const [todo] = await db
			.insert(todos)
			.values({
				userId,
				title: title,
			})
			.returning();
		return c.json(todo, 201);
	})

	.get("/", async (c) => {
		const db = getDb(c.env.DATABASE_URL);
		const userId = c.get("userId");
		const todosList = await db
			.select()
			.from(todos)
			.where(eq(todos.userId, userId));
		return c.json(todosList);
	})
	.delete(
		"/:id",
		zValidator("param", z.object({ id: z.string() })),
		async (c) => {
			const db = getDb(c.env.DATABASE_URL);

			const userId = c.get("userId");
			const { id } = c.req.valid("param");

			const [deleted] = await db
				.delete(todos)
				.where(and(eq(todos.id, id), eq(todos.userId, userId)))
				.returning();

			if (!deleted) return c.json({ message: "Todo not found" }, 404);
			return c.json(deleted);
		},
	)
	

export default app;
