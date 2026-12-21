import { and, eq, gte } from "drizzle-orm";
import { getDb } from "../db";
import { appointments, salons, services } from "../db/schema";
;
import { localDateOf } from "../lib/time";
import { AvailabilityError, getAvailableSlots } from "../services/availability";

type Db = ReturnType<typeof getDb>;
const MAX_UPCOMING_PER_PHONE = 3;

export class BookingError extends Error {
    constructor(message: string, public status: 400 | 404 | 409 = 409) {
        super(message);
    }
}

// Postgres "exclusion_violation": the DB refused an overlapping booking
const isExclusionViolation = (error: unknown) => {
    const e = error as { code?: string; cause?: { code?: string } };
    return e?.code === "23P01" || e?.cause?.code === "23P01";
};

export type BookingInput = {
    salonId: string;
    serviceId: string;
    staffId?: string;
    start: string; // ISO instant, taken from a slot returned by availability
    customerName: string;
    customerPhone: string;
    idempotencyKey: string;
};

async function findByKey(db: Db, salonId: string, key: string) {
    const [row] = await db
        .select()
        .from(appointments)
        .where(and(eq(appointments.salonId, salonId), eq(appointments.idempotencyKey, key)));
    return row ?? null;
}

export async function createBooking(db: Db, input: BookingInput) {
    const startDate = new Date(input.start);
    if (Number.isNaN(startDate.getTime())) throw new BookingError("Invalid start time", 400);

    // 1. same request sent twice (retry, double click): return the first result
    const existing = await findByKey(db, input.salonId, input.idempotencyKey);
    if (existing) return { appointment: existing, replayed: true };
	// NEW: paste the cap here
	const upcoming = await db.$count(
		appointments,
		and(
			eq(appointments.salonId, input.salonId),
			eq(appointments.customerPhone, input.customerPhone),
			eq(appointments.status, "confirmed"),
			gte(appointments.endAt, new Date()),
		),
	);
	if (upcoming >= MAX_UPCOMING_PER_PHONE) {
		throw new BookingError(
			"This phone number already has 3 upcoming appointments. Please contact the salon to book more.",
			409,
		);
	}
    const [salon] = await db
        .select({ timezone: salons.timezone })
        .from(salons)
        .where(eq(salons.id, input.salonId));
    if (!salon) throw new BookingError("Salon not found", 404);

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
    if (!service) throw new BookingError("Service not found", 404);

    // 2. recheck availability, never trust what the client or the AI says is free
    let slots: Awaited<ReturnType<typeof getAvailableSlots>>["slots"];
    try {
        ({ slots } = await getAvailableSlots(db, {
            salonId: input.salonId,
            serviceId: input.serviceId,
            date: localDateOf(startDate, salon.timezone),
            staffId: input.staffId,
        }));
    } catch (error) {
        if (error instanceof AvailabilityError) throw new BookingError(error.message, error.status);
        throw error;
    }

    const slot = slots.find((s) => s.start === startDate.toISOString());
    if (!slot) throw new BookingError("That time is no longer available", 409);

    // 3. the customer's chosen staff member, or the first free one for "anyone"
    const staffId = input.staffId ?? slot.staffIds[0];

    // 4. one atomic insert. The DB constraint is the last line of defense against double booking
    try {
        const [created] = await db
            .insert(appointments)
            .values({
                salonId: input.salonId,
                staffId,
                serviceId: service.id,
                customerName: input.customerName,
                customerPhone: input.customerPhone,
                serviceName: service.name, // snapshots, so later edits don't rewrite history
                priceMinor: service.priceMinor,
                startAt: startDate,
                endAt: new Date(startDate.getTime() + service.durationMin * 60_000),
                idempotencyKey: input.idempotencyKey,
            })
            .onConflictDoNothing({ target: [appointments.salonId, appointments.idempotencyKey] })
            .returning();

        if (created) return { appointment: created, replayed: false };

        // two identical requests raced: the other one won, return its result
        const winner = await findByKey(db, input.salonId, input.idempotencyKey);
        if (winner) return { appointment: winner, replayed: true };
        throw new BookingError("Could not create the booking", 409);
    } catch (error) {
        if (isExclusionViolation(error)) {
            throw new BookingError("That time was just taken. Please choose another.", 409);
        }
        throw error;
    }
}


export async function rescheduleAppointment(
	db: Db,
	input: { salonId: string; appointmentId: string; start: string; skipNotice?: boolean },
) {
	const startDate = new Date(input.start);
	if (Number.isNaN(startDate.getTime())) throw new BookingError("Invalid start time", 400);

	const [appt] = await db
		.select()
		.from(appointments)
		.where(and(eq(appointments.id, input.appointmentId), eq(appointments.salonId, input.salonId)));
	if (!appt) throw new BookingError("Appointment not found", 404);
	if (appt.status !== "confirmed") {
		throw new BookingError("Only confirmed appointments can be rescheduled", 409);
	}
	if (appt.endAt.getTime() < Date.now()) {
		throw new BookingError("Past appointments can't be rescheduled", 409);
	}
	if (startDate.getTime() === appt.startAt.getTime()) {
		throw new BookingError("That's already the current time", 400);
	}

	const [salon] = await db
		.select({ timezone: salons.timezone })
		.from(salons)
		.where(eq(salons.id, input.salonId));
	if (!salon) throw new BookingError("Salon not found", 404);

	// keep the original length, even if the service was edited since
	const durationMin = Math.round((appt.endAt.getTime() - appt.startAt.getTime()) / 60_000);

	// recheck availability for the same staff member, ignoring this appointment itself
	let slots: Awaited<ReturnType<typeof getAvailableSlots>>["slots"];
	try {
		({ slots } = await getAvailableSlots(db, {
			salonId: input.salonId,
			durationMin,
			date: localDateOf(startDate, salon.timezone),
			staffId: appt.staffId,
			excludeAppointmentId: appt.id,
			skipNotice: input.skipNotice ?? true, // owners skip the notice rule, customers don't
		}));
	} catch (error) {
		if (error instanceof AvailabilityError) throw new BookingError(error.message, error.status);
		throw error;
	}
	if (!slots.some((s) => s.start === startDate.toISOString())) {
		throw new BookingError("That time isn't available", 409);
	}

	try {
		const [updated] = await db
			.update(appointments)
			.set({
				startAt: startDate,
				endAt: new Date(startDate.getTime() + durationMin * 60_000),
			})
			.where(and(eq(appointments.id, appt.id), eq(appointments.status, "confirmed")))
			.returning();
		if (!updated) throw new BookingError("Appointment not found", 404);
		return updated;
	} catch (error) {
		// the database refused an overlapping booking: someone took that slot a moment ago
		if (isExclusionViolation(error)) {
			throw new BookingError("That time was just taken. Please choose another.", 409);
		}
		throw error;
	}
}