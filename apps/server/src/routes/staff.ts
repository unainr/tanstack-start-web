import { Hono } from "hono";
import { getDb } from "../db";
import { appointments, salons, staff } from "../db/schema";
import { and, asc, eq } from "drizzle-orm";
import { requireUser } from "../middleware/auth";
import { createStaffSchema, staffIdParam, staffListQuery, updateStaffSchema } from "../schemas/staff-schema";
import { zValidator } from "@hono/zod-validator";
import { deleteImageKitFile } from "../lib/image-kit-auth";
type Db = ReturnType<typeof getDb>;
async function ownsSalon(db: Db, userId: string, salonId: string) {
	const [row] = await db
		.select({ id: salons.id })
		.from(salons)
		.where(and(eq(salons.id, salonId), eq(salons.ownerClerkId, userId)));
	return Boolean(row);
}

// staff row, only if its salon belongs to this user
async function getOwnedStaff(db: Db, userId: string, staffId: string) {
	const [row] = await db
		.select({ member: staff })
		.from(staff)
		.innerJoin(salons, eq(staff.salonId, salons.id))
		.where(and(eq(staff.id, staffId), eq(salons.ownerClerkId, userId)));
	return row?.member ?? null;
}

const app = new Hono<{ Bindings: CloudflareBindings }>()
.use(requireUser)

// GET /staff?salonId=...: list a salon's staff
	.get("/", zValidator("query", staffListQuery), async (c) => {
		const db = getDb(c.env.DATABASE_URL);
		const { salonId } = c.req.valid("query");

		if (!(await ownsSalon(db, c.get("userId"), salonId))) {
			return c.json({ error: "Salon not found" }, 404);
		}

		const rows = await db
			.select()
			.from(staff)
			.where(eq(staff.salonId, salonId))
			.orderBy(asc(staff.createdAt));
		return c.json(rows);
	})

    // POST /staff: add a staff member
	.post("/", zValidator("json", createStaffSchema), async (c) => {
		const db = getDb(c.env.DATABASE_URL);
		const input = c.req.valid("json");

		if (!(await ownsSalon(db, c.get("userId"), input.salonId))) {
			return c.json({ error: "Salon not found" }, 404);
		}

		// no image, no file id
		const imageFileId = input.image ? input.imageFileId : null;

		const [member] = await db
			.insert(staff)
			.values({ ...input, imageFileId })
			.returning();
		return c.json(member, 201);
	})

    // PATCH /staff/:id: edit (also used to activate/deactivate)
	.patch(
		"/:id",
		zValidator("param", staffIdParam),
		zValidator("json", updateStaffSchema),
		async (c) => {
			const { id } = c.req.valid("param");
			const changes = c.req.valid("json");
			const db = getDb(c.env.DATABASE_URL);

			if (Object.values(changes).every((v) => v === undefined)) {
				return c.json({ error: "No changes provided" }, 400);
			}
			if (changes.image === null) changes.imageFileId = null;

			const existing = await getOwnedStaff(db, c.get("userId"), id);
			if (!existing) return c.json({ error: "Staff member not found" }, 404);

			const [updated] = await db
				.update(staff)
				.set(changes)
				.where(eq(staff.id, id))
				.returning();

			// photo replaced or removed: delete the old file (never fail the edit over it)
			if (existing.imageFileId && existing.imageFileId !== updated.imageFileId) {
				try {
					await deleteImageKitFile({
						fileId: existing.imageFileId,
						privateKey: c.env.IMAGEKIT_PRIVATE_KEY,
					});
				} catch (error) {
					console.error("Old staff photo cleanup failed", error);
				}
			}
			return c.json(updated);
		},
	)

	// DELETE /staff/:id
	.delete("/:id", zValidator("param", staffIdParam), async (c) => {
		const { id } = c.req.valid("param");
		const db = getDb(c.env.DATABASE_URL);

		const existing = await getOwnedStaff(db, c.get("userId"), id);
		if (!existing) return c.json({ error: "Staff member not found" }, 404);

		// appointments reference staff, so deleting would fail (or erase history)
		const booked = await db.$count(appointments, eq(appointments.staffId, id));
		if (booked > 0) {
			return c.json(
				{ error: "This staff member has appointments. Deactivate them instead of deleting." },
				409,
			);
		}

		if (existing.imageFileId) {
			try {
				await deleteImageKitFile({
					fileId: existing.imageFileId,
					privateKey: c.env.IMAGEKIT_PRIVATE_KEY,
				});
			} catch (error) {
				console.error("Staff photo delete failed", error);
				return c.json({ error: "Failed to delete photo from ImageKit" }, 500);
			}
		}

		await db.delete(staff).where(eq(staff.id, id));
		return c.json({ success: true });
	});

export default app;
