import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { and, asc, eq } from "drizzle-orm";
import { requireUser } from "../middleware/auth";
import { saveTimeSlotsSchema, timeSlotsQuery } from "../schemas/time-slots-schema";
import { getDb } from "../db";
import { salons, timeSlots } from "../db/schema";

type Db = ReturnType<typeof getDb>;

async function ownsSalon(db: Db, userId: string, salonId: string) {
	const [row] = await db
		.select({ id: salons.id })
		.from(salons)
		.where(and(eq(salons.id, salonId), eq(salons.ownerClerkId, userId)));
	return Boolean(row);
}

const app = new Hono<{ Bindings: CloudflareBindings }>()
	.use(requireUser)

	// GET /time-slots?salonId=...
	.get("/", zValidator("query", timeSlotsQuery), async (c) => {
		const db = getDb(c.env.DATABASE_URL);
		const { salonId } = c.req.valid("query");

		if (!(await ownsSalon(db, c.get("userId"), salonId))) {
			return c.json({ error: "Salon not found" }, 404);
		}

		const rows = await db
			.select()
			.from(timeSlots)
			.where(eq(timeSlots.salonId, salonId))
			.orderBy(asc(timeSlots.dayOfWeek), asc(timeSlots.startTime));
		return c.json(rows);
	})

	// PUT /time-slots: replace the whole weekly schedule
	.put("/", zValidator("json", saveTimeSlotsSchema), async (c) => {
		const db = getDb(c.env.DATABASE_URL);
		const { salonId, slotLengthMin, days } = c.req.valid("json");

		if (!(await ownsSalon(db, c.get("userId"), salonId))) {
			return c.json({ error: "Salon not found" }, 404);
		}

		const values = days.map((d) => ({ salonId, slotLengthMin, ...d }));

		// one atomic request: delete the old week, insert the new one
		await db.batch([
			db.delete(timeSlots).where(eq(timeSlots.salonId, salonId)),
			...(values.length ? [db.insert(timeSlots).values(values)] : []),
		]);

		const saved = await db
			.select()
			.from(timeSlots)
			.where(eq(timeSlots.salonId, salonId))
			.orderBy(asc(timeSlots.dayOfWeek));
		return c.json(saved);
	});

export default app;