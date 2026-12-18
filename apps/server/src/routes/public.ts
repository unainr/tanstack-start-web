import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "../db";
import { salons } from "../db/schema";
import { AvailabilityError, getAvailableSlots } from "../services/availability";

import { staff } from "../db/schema";
import { formatLocalTime, localDateOf } from "../lib/time";
import { BookingError, createBooking } from "../services/booking";

const bookingBody = z.object({
	serviceId: z.string().min(1),
	staffId: z.string().min(1).optional(), // leave out for "anyone"
	start: z.iso.datetime(), // exactly the `start` of a slot from the availability endpoint
	customerName: z.string().trim().min(2).max(80),
	customerPhone: z
		.string()
		.trim()
		.transform((v) => v.replace(/[\s\-()]/g, ""))
		.refine((v) => /^\+?\d{7,15}$/.test(v), "Enter a valid phone number"),
	idempotencyKey: z.string().min(8).max(64), // generated once per booking attempt
});
const availabilityQuery = z.object({
	serviceId: z.string().min(1),
	date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD"),
	staffId: z.string().min(1).optional(),
});

const app = new Hono<{ Bindings: CloudflareBindings }>()

	// GET /public/salons/:slug/availability?serviceId=...&date=2026-12-21&staffId=...
	.get(
		"/salons/:slug/availability",
		zValidator("param", z.object({ slug: z.string().min(1) })),
		zValidator("query", availabilityQuery),
		async (c) => {
			const db = getDb(c.env.DATABASE_URL);
			const { slug } = c.req.valid("param");
			const query = c.req.valid("query");

			// only published salons are public
			const [salon] = await db
				.select({ id: salons.id })
				.from(salons)
				.where(and(eq(salons.slug, slug), eq(salons.isPublished, true)));
			if (!salon) return c.json({ error: "Salon not found" }, 404);

			try {
				return c.json(await getAvailableSlots(db, { salonId: salon.id, ...query }));
			} catch (error) {
				if (error instanceof AvailabilityError) {
					return c.json({ error: error.message }, error.status);
				}
				throw error;
			}
		},
	)

	// POST /public/salons/:slug/bookings
.post(
	"/salons/:slug/bookings",
	zValidator("param", z.object({ slug: z.string().min(1) })),
	zValidator("json", bookingBody),
	async (c) => {
		const db = getDb(c.env.DATABASE_URL);
		const { slug } = c.req.valid("param");
		const body = c.req.valid("json");

		const [salon] = await db
			.select({ id: salons.id, timezone: salons.timezone })
			.from(salons)
			.where(and(eq(salons.slug, slug), eq(salons.isPublished, true)));
		if (!salon) return c.json({ error: "Salon not found" }, 404);

		try {
			const { appointment, replayed } = await createBooking(db, { salonId: salon.id, ...body });

			const [member] = await db
				.select({ name: staff.name })
				.from(staff)
				.where(eq(staff.id, appointment.staffId));

			return c.json(
				{
					id: appointment.id,
					status: appointment.status,
					date: localDateOf(appointment.startAt, salon.timezone),
					time: formatLocalTime(appointment.startAt, salon.timezone),
					start: appointment.startAt.toISOString(),
					end: appointment.endAt.toISOString(),
					timezone: salon.timezone,
					staffName: member?.name ?? "",
					serviceName: appointment.serviceName,
					priceMinor: appointment.priceMinor,
					replayed,
				},
				replayed ? 200 : 201,
			);
		} catch (error) {
			if (error instanceof BookingError) {
				return c.json({ error: error.message }, error.status);
			}
			throw error;
		}
	},
);

export default app;