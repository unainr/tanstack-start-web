import { Hono } from "hono";
import { requireUser } from "../middleware/auth";
import { zValidator } from "@hono/zod-validator";
import {
	createSalonSchema,
	salonIdParam,
	updateSalonSchema,
} from "../schemas/salons-schema";
import { getDb } from "../db";
import { salons } from "../db/schema";
import { generateSlug } from "../lib/utils";
import { and, desc, eq } from "drizzle-orm";
import { deleteImageKitFile } from "../lib/image-kit-auth";

const app = new Hono<{ Bindings: CloudflareBindings }>()
	.use(requireUser)

	.post("/", zValidator("json", createSalonSchema), async (c) => {
		const db = getDb(c.env.DATABASE_URL);
		const userId = c.get("userId");
		const input = c.req.valid("json");
		const slug = generateSlug(input.name);
		// no logo, no file id
		const logoFileId = input.logo ? input.logoFileId : null;

		try {
			const [salon] = await db
				.insert(salons)
				.values({
					...input,
					logoFileId,
					ownerClerkId: userId,
					slug,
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
	})
	// apps/server/src/routes/salons.ts

	// GET /:id — single salon (scoped to owner)
	.get("/:id", requireUser, async (c) => {
		const ownerId = c.get("userId");
		const id = c.req.param("id");
		const db = getDb(c.env.DATABASE_URL);

		const [salon] = await db
			.select()
			.from(salons)
			.where(and(eq(salons.id, id), eq(salons.ownerClerkId, ownerId)));

		if (!salon) {
			return c.json({ error: "Salon not found" }, 404);
		}

		return c.json(salon);
	})

	// PATCH /salons/:id: save the edits
	.patch(
		"/:id",
		zValidator("param", salonIdParam),
		zValidator("json", updateSalonSchema),
		async (c) => {
			const { id } = c.req.valid("param");
			const changes = c.req.valid("json");
			const ownerId = c.get("userId");
			const db = getDb(c.env.DATABASE_URL);

			if (Object.values(changes).every((v) => v === undefined)) {
				return c.json({ error: "No changes provided" }, 400);
			}
			// logo removed, so drop the file id too
			if (changes.logo === null) changes.logoFileId = null;
			const [existing] = await db
				.select()
				.from(salons)
				.where(and(eq(salons.id, id), eq(salons.ownerClerkId, ownerId)));
			if (!existing) return c.json({ error: "Salon not found" }, 404);

			const [updated] = await db
				.update(salons)
				.set(changes)
				.where(and(eq(salons.id, id), eq(salons.ownerClerkId, c.get("userId"))))
				.returning();
			if (!updated) return c.json({ error: "Salon not found" }, 404);
			// logo replaced or removed: delete the old file (never fail the edit over it)

			if (existing.logoFileId && existing.logoFileId !== updated.logoFileId) {
				try {
					await deleteImageKitFile({
						fileId: existing.logoFileId,
						privateKey: c.env.IMAGEKIT_PRIVATE_KEY,
					});
				} catch (error) {
					console.error("Old logo cleanup failed", error);
				}
			}
			return c.json(updated);
		},
	)

	// DELETE /:id — delete salon
	.delete("/:id", zValidator("param", salonIdParam), requireUser, async (c) => {
		const ownerId = c.get("userId");
		const { id } = c.req.valid("param");
		const db = getDb(c.env.DATABASE_URL);

		const [existing] = await db
			.select()
			.from(salons)
			.where(and(eq(salons.id, id), eq(salons.ownerClerkId, ownerId)));

		if (!existing) {
			return c.json({ error: "Salon not found" }, 404);
		}
		if (existing.logoFileId) {
			try {
				await deleteImageKitFile({
					fileId: existing.logoFileId,
					privateKey: c.env.IMAGEKIT_PRIVATE_KEY,
				});
			} catch (error) {
				return c.json(
					{ error: "Failed to delete logo file from ImageKit" },
					500,
				);	
			}
		}
		await db
			.delete(salons)
			.where(and(eq(salons.id, id), eq(salons.ownerClerkId, ownerId)));

		return c.json({ success: true });
	});
export default app;
