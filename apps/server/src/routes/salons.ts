import { Hono } from "hono";
import { requireUser } from "../middleware/auth";
import { zValidator } from "@hono/zod-validator";
import {
	agentModeSchema,
	createSalonSchema,
	publishSchema,
	salonIdParam,
	updateSalonSchema,
} from "../schemas/salons-schema";
import { getDb } from "../db";
import { salons, services, staff, timeSlots } from "../db/schema";
import { generateSlug } from "../lib/utils";
import { and, desc, eq } from "drizzle-orm";
import { deleteImageKitFile } from "../lib/image-kit-auth";
import { hasProPlan } from "../lib/polar";

type Db = ReturnType<typeof getDb>;

// what the salon still needs before it can go public
async function getReadiness(db: Db, salonId: string) {
	const [serviceCount, staffCount, slotCount] = await Promise.all([
		db.$count(
			services,
			and(eq(services.salonId, salonId), eq(services.isActive, true)),
		),
		db.$count(staff, and(eq(staff.salonId, salonId), eq(staff.isActive, true))),
		db.$count(timeSlots, eq(timeSlots.salonId, salonId)),
	]);
	return {
		hasService: serviceCount > 0,
		hasStaff: staffCount > 0,
		hasSlots: slotCount > 0,
	};
}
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
	// GET /:id/readiness: setup checklist
	.get("/:id/readiness", zValidator("param", salonIdParam), async (c) => {
		const { id } = c.req.valid("param");
		const db = getDb(c.env.DATABASE_URL);

		const [salon] = await db
			.select({ id: salons.id })
			.from(salons)
			.where(and(eq(salons.id, id), eq(salons.ownerClerkId, c.get("userId"))));
		if (!salon) return c.json({ error: "Salon not found" }, 404);

		return c.json(await getReadiness(db, id));
	})

	// PATCH /:id/agent-mode: chat | voice | disabled (one column, so both can never be on)
	.patch(
		"/:id/agent-mode",
		zValidator("param", salonIdParam),
		zValidator("json", agentModeSchema),
		async (c) => {
			const { id } = c.req.valid("param");
			const { agentMode } = c.req.valid("json");
			const db = getDb(c.env.DATABASE_URL);
			// polarPayemnts
			if (agentMode === "voice") {
				let pro = false;
				try {
					pro = await hasProPlan(c.env, c.get("userId"));
				} catch (error) {
					console.error("plan check failed", error);
					return c.json(
						{ error: "Couldn't verify your plan right now. Please try again." },
						503,
					);
				}
				if (!pro) {
					return c.json(
						{
							error:
								"Voice receptionist is part of the Pro plan. Upgrade to turn it on.",
						},
						403,
					);
				}
			}
			const [updated] = await db
				.update(salons)
				.set({ agentMode })
				.where(and(eq(salons.id, id), eq(salons.ownerClerkId, c.get("userId"))))
				.returning({ id: salons.id, agentMode: salons.agentMode });
			if (!updated) return c.json({ error: "Salon not found" }, 404);
			return c.json(updated);
		},
	)

	// PATCH /:id/publish: go live / take offline
	.patch(
		"/:id/publish",
		zValidator("param", salonIdParam),
		zValidator("json", publishSchema),
		async (c) => {
			const { id } = c.req.valid("param");
			const { isPublished } = c.req.valid("json");
			const db = getDb(c.env.DATABASE_URL);

			const [salon] = await db
				.select({ id: salons.id })
				.from(salons)
				.where(
					and(eq(salons.id, id), eq(salons.ownerClerkId, c.get("userId"))),
				);
			if (!salon) return c.json({ error: "Salon not found" }, 404);

			if (isPublished) {
				const ready = await getReadiness(db, id);
				const missing = [
					!ready.hasService && "an active service",
					!ready.hasStaff && "an active staff member",
					!ready.hasSlots && "booking time slots",
				].filter(Boolean);
				if (missing.length) {
					return c.json(
						{ error: `Before publishing, add ${missing.join(", ")}` },
						400,
					);
				}
			}

			const [updated] = await db
				.update(salons)
				.set({ isPublished })
				.where(eq(salons.id, id))
				.returning({
					id: salons.id,
					slug: salons.slug,
					isPublished: salons.isPublished,
				});
			return c.json(updated);
		},
	)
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

		// 1. collect staff photo ids BEFORE the delete, because the cascade removes the rows
		const photos = await db
			.select({ fileId: staff.imageFileId })
			.from(staff)
			.where(eq(staff.salonId, id));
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
		// 3. staff photos: best effort, a missing photo should never block deleting the salon
		await Promise.allSettled(
			photos
				.filter((p) => p.fileId)
				.map((p) =>
					deleteImageKitFile({
						fileId: p.fileId!,
						privateKey: c.env.IMAGEKIT_PRIVATE_KEY,
					}),
				),
		);
		await db
			.delete(salons)
			.where(and(eq(salons.id, id), eq(salons.ownerClerkId, ownerId)));

		return c.json({ success: true });
	});
export default app;
