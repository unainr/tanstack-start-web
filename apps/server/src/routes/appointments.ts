import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { and, asc, desc, eq, gte, lt } from "drizzle-orm";
import { z } from "zod";
import { requireUser } from "../middleware/auth";
import { getDb } from "../db";
import { appointments, salons, staff } from "../db/schema";

const listQuery = z.object({
	salonId: z.string().min(1),
	range: z.enum(["upcoming", "past", "cancelled"]).default("upcoming"),
});
const idParam = z.object({ id: z.string().min(1) });

const app = new Hono<{ Bindings: CloudflareBindings }>()
	.use(requireUser)

	// GET /appointments?salonId=...&range=upcoming|past|cancelled
	.get("/", zValidator("query", listQuery), async (c) => {
		const db = getDb(c.env.DATABASE_URL);
		const { salonId, range } = c.req.valid("query");

		const [salon] = await db
			.select({ id: salons.id })
			.from(salons)
			.where(and(eq(salons.id, salonId), eq(salons.ownerClerkId, c.get("userId"))));
		if (!salon) return c.json({ error: "Salon not found" }, 404);

		const now = new Date();
		const filter =
			range === "upcoming"
				? and(eq(appointments.status, "confirmed"), gte(appointments.endAt, now))
				: range === "past"
					? and(eq(appointments.status, "confirmed"), lt(appointments.endAt, now))
					: eq(appointments.status, "cancelled");

		const rows = await db
			.select({
				id: appointments.id,
				startAt: appointments.startAt,
				endAt: appointments.endAt,
				status: appointments.status,
				customerName: appointments.customerName,
				customerPhone: appointments.customerPhone,
				serviceName: appointments.serviceName,
				priceMinor: appointments.priceMinor,
				staffName: staff.name,
			})
			.from(appointments)
			.innerJoin(staff, eq(appointments.staffId, staff.id))
			.where(and(eq(appointments.salonId, salonId), filter))
			.orderBy(range === "upcoming" ? asc(appointments.startAt) : desc(appointments.startAt))
			.limit(200);

		return c.json(rows);
	})

	// PATCH /appointments/:id/cancel
	.patch("/:id/cancel", zValidator("param", idParam), async (c) => {
		const db = getDb(c.env.DATABASE_URL);
		const { id } = c.req.valid("param");

		// only appointments of salons this user owns
		const [row] = await db
			.select({ status: appointments.status })
			.from(appointments)
			.innerJoin(salons, eq(appointments.salonId, salons.id))
			.where(and(eq(appointments.id, id), eq(salons.ownerClerkId, c.get("userId"))));
		if (!row) return c.json({ error: "Appointment not found" }, 404);
		if (row.status !== "confirmed") return c.json({ error: "Already cancelled" }, 409);

		const [updated] = await db
			.update(appointments)
			.set({ status: "cancelled" })
			.where(and(eq(appointments.id, id), eq(appointments.status, "confirmed")))
			.returning({ id: appointments.id, status: appointments.status });
		return c.json(updated);
	});

export default app;