import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { and, asc, eq } from "drizzle-orm";
import { requireUser } from "../middleware/auth";
import {
	createServiceSchema,
	serviceIdParam,
	serviceListQuery,
	updateServiceSchema,
} from "../schemas/services-schema";
import { getDb } from "../db";
import { salons, services } from "../db/schema";

type Db = ReturnType<typeof getDb>;

async function ownsSalon(db: Db, userId: string, salonId: string) {
	const [row] = await db
		.select({ id: salons.id })
		.from(salons)
		.where(and(eq(salons.id, salonId), eq(salons.ownerClerkId, userId)));
	return Boolean(row);
}

// true only if the service's salon belongs to this user
async function ownsService(db: Db, userId: string, serviceId: string) {
	const [row] = await db
		.select({ id: services.id })
		.from(services)
		.innerJoin(salons, eq(services.salonId, salons.id))
		.where(and(eq(services.id, serviceId), eq(salons.ownerClerkId, userId)));
	return Boolean(row);
}

const app = new Hono<{ Bindings: CloudflareBindings }>()
	.use(requireUser)

	// GET /services?salonId=...
	.get("/", zValidator("query", serviceListQuery), async (c) => {
		const db = getDb(c.env.DATABASE_URL);
		const { salonId } = c.req.valid("query");

		if (!(await ownsSalon(db, c.get("userId"), salonId))) {
			return c.json({ error: "Salon not found" }, 404);
		}

		const rows = await db
			.select()
			.from(services)
			.where(eq(services.salonId, salonId))
			.orderBy(asc(services.createdAt));
		return c.json(rows);
	})

	// POST /services
	.post("/", zValidator("json", createServiceSchema), async (c) => {
		const db = getDb(c.env.DATABASE_URL);
		const input = c.req.valid("json");

		if (!(await ownsSalon(db, c.get("userId"), input.salonId))) {
			return c.json({ error: "Salon not found" }, 404);
		}

		const [service] = await db.insert(services).values(input).returning();
		return c.json(service, 201);
	})

	// PATCH /services/:id (also activate / deactivate)
	.patch(
		"/:id",
		zValidator("param", serviceIdParam),
		zValidator("json", updateServiceSchema),
		async (c) => {
			const { id } = c.req.valid("param");
			const changes = c.req.valid("json");
			const db = getDb(c.env.DATABASE_URL);

			if (Object.values(changes).every((v) => v === undefined)) {
				return c.json({ error: "No changes provided" }, 400);
			}
			if (!(await ownsService(db, c.get("userId"), id))) {
				return c.json({ error: "Service not found" }, 404);
			}

			const [updated] = await db
				.update(services)
				.set(changes)
				.where(eq(services.id, id))
				.returning();
			return c.json(updated);
		},
	)

	// DELETE /services/:id
	.delete("/:id", zValidator("param", serviceIdParam), async (c) => {
		const { id } = c.req.valid("param");
		const db = getDb(c.env.DATABASE_URL);

		if (!(await ownsService(db, c.get("userId"), id))) {
			return c.json({ error: "Service not found" }, 404);
		}

		// safe: appointments.serviceId is "set null" and each appointment keeps its own
		// name/price snapshot, so old bookings stay intact
		await db.delete(services).where(eq(services.id, id));
		return c.json({ success: true });
	});

export default app;