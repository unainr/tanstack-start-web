import { and, eq, gt, inArray, lt, ne } from "drizzle-orm";
import { getDb } from "../db";
import { appointments, salons, services, staff, timeSlots } from "../db/schema";
import { dayOfWeekOf, formatLocalTime, zonedToUtc } from "../lib/time";
import { generateStarts } from "../lib/slots";

type Db = ReturnType<typeof getDb>;

// booking rules (move these to salon settings later if owners ask)
export const MIN_NOTICE_MIN = 60;
export const MAX_ADVANCE_DAYS = 30;

export class AvailabilityError extends Error {
	constructor(message: string, public status: 400 | 404 = 404) {
		super(message);
	}
}

export async function getAvailableSlots(
	db: Db,
	input: {
		salonId: string;
		date: string;
		serviceId?: string;
		durationMin?: number; // used instead of a service (rescheduling keeps the old length)
		staffId?: string;
		excludeAppointmentId?: string; // ignore this appointment when checking for clashes
		skipNotice?: boolean; // owner moves: block the past, not the minimum-notice window
		now?: Date;
	},
) {
	const now = input.now ?? new Date();

	const [salon] = await db
		.select({ timezone: salons.timezone })
		.from(salons)
		.where(eq(salons.id, input.salonId));
	if (!salon) throw new AvailabilityError("Salon not found");

	let durationMin: number;
	let priceMinor = 0;
	if (input.durationMin !== undefined) {
		durationMin = input.durationMin;
	} else {
		if (!input.serviceId) throw new AvailabilityError("Service not found");
		const [service] = await db
			.select()
			.from(services)
			.where(
				and(
					eq(services.id, input.serviceId),
					eq(services.salonId, input.salonId),
					eq(services.isActive, true),
				),
			);
		if (!service) throw new AvailabilityError("Service not found");
		durationMin = service.durationMin;
		priceMinor = service.priceMinor;
	}

	// active staff only (one specific person if the customer asked for them)
	const staffRows = await db
		.select({ id: staff.id })
		.from(staff)
		.where(
			and(
				eq(staff.salonId, input.salonId),
				eq(staff.isActive, true),
				input.staffId ? eq(staff.id, input.staffId) : undefined,
			),
		);
	if (input.staffId && staffRows.length === 0) {
		throw new AvailabilityError("Staff member not found");
	}

	const result = (slots: { start: string; end: string; label: string; staffIds: string[] }[]) => ({
		date: input.date,
		timezone: salon.timezone,
		durationMin,
		priceMinor,
		slots,
	});

	// no row for that weekday = the salon is closed
	const [hours] = await db
		.select()
		.from(timeSlots)
		.where(
			and(
				eq(timeSlots.salonId, input.salonId),
				eq(timeSlots.dayOfWeek, dayOfWeekOf(input.date)),
			),
		);
	if (!hours || staffRows.length === 0) return result([]);

	const dayStart = zonedToUtc(input.date, hours.startTime.slice(0, 5), salon.timezone).getTime();
	const dayEnd = zonedToUtc(input.date, hours.endTime.slice(0, 5), salon.timezone).getTime();

	if (dayStart > now.getTime() + MAX_ADVANCE_DAYS * 86_400_000) return result([]);
	const earliest = input.skipNotice ? now.getTime() : now.getTime() + MIN_NOTICE_MIN * 60_000;

	// confirmed appointments overlapping that day, for the staff we care about
	const staffIds = staffRows.map((s) => s.id);
	const booked = await db
		.select({ staffId: appointments.staffId, startAt: appointments.startAt, endAt: appointments.endAt })
		.from(appointments)
		.where(
			and(
				inArray(appointments.staffId, staffIds),
				eq(appointments.status, "confirmed"),
				lt(appointments.startAt, new Date(dayEnd)),
				gt(appointments.endAt, new Date(dayStart)),
				input.excludeAppointmentId ? ne(appointments.id, input.excludeAppointmentId) : undefined,
			),
		);

	// start time -> which staff are free at that time
	const startsMap = new Map<number, string[]>();
	for (const id of staffIds) {
		const busy = booked
			.filter((b) => b.staffId === id)
			.map((b) => ({ start: b.startAt.getTime(), end: b.endAt.getTime() }));

		const starts = generateStarts({
			dayStart,
			dayEnd,
			intervalMin: hours.slotLengthMin,
			durationMin,
			busy,
			earliest,
		});
		for (const s of starts) {
			const list = startsMap.get(s) ?? [];
			list.push(id);
			startsMap.set(s, list);
		}
	}

	const durationMs = durationMin * 60_000;
	const slots = [...startsMap.entries()]
		.sort((a, b) => a[0] - b[0])
		.map(([start, ids]) => ({
			start: new Date(start).toISOString(),
			end: new Date(start + durationMs).toISOString(),
			label: formatLocalTime(new Date(start), salon.timezone), // "10:30" for the customer
			staffIds: ids,
		}));

	return result(slots);
}