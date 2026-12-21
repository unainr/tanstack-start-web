import { and, eq, gte } from "drizzle-orm";
import { getDb } from "../db";
import { appointments, chatSessions, staff } from "../db/schema";
import { bookingCodeFor, normalizeCode } from "../lib/booking-code";

import { formatLocalTime, localDateOf } from "../lib/time";
import { normalizePhone } from "../lib/utils";

type Db = ReturnType<typeof getDb>;

const MAX_FAILED_LOOKUPS = 5; // wrong phone/code attempts per chat or call
const MIN_CHANGE_NOTICE_MIN = 120; // nearer than this, the customer must call the salon

export class ManageError extends Error {}

export type ManageContext = { db: Db; salonId: string; sessionId: string; secret: string };

// the customer's upcoming booking, only if phone AND code match
export async function findOwnedBooking(
	ctx: ManageContext,
	input: { customerPhone: string; bookingCode: string },
) {
	const { db, salonId, sessionId, secret } = ctx;

	const [session] = await db
		.select({ draft: chatSessions.bookingDraft })
		.from(chatSessions)
		.where(and(eq(chatSessions.id, sessionId), eq(chatSessions.salonId, salonId)));

	const failed = session?.draft?.failedLookups ?? 0;
	if (failed >= MAX_FAILED_LOOKUPS) {
		throw new ManageError(
			"Too many incorrect attempts. For safety, please contact the salon directly to change a booking.",
		);
	}

	const phone = normalizePhone(input.customerPhone);
	if (!phone) {
		throw new ManageError("That phone number doesn't look valid. Ask the customer to repeat it.");
	}
	const code = normalizeCode(input.bookingCode);

	const rows = await db
		.select()
		.from(appointments)
		.where(
			and(
				eq(appointments.salonId, salonId),
				eq(appointments.customerPhone, phone),
				eq(appointments.status, "confirmed"),
				gte(appointments.endAt, new Date()),
			),
		);

	for (const row of rows) {
		if ((await bookingCodeFor(secret, row.id)) === code) return row;
	}

	// wrong phone or code: count it
	await db
		.update(chatSessions)
		.set({ bookingDraft: { ...(session?.draft ?? {}), failedLookups: failed + 1 } })
		.where(eq(chatSessions.id, sessionId));
	throw new ManageError(
		"No upcoming booking matches that phone number and code. Ask the customer to double-check both.",
	);
}

export function assertCanChange(appt: { startAt: Date }) {
	if (appt.startAt.getTime() - Date.now() < MIN_CHANGE_NOTICE_MIN * 60_000) {
		throw new ManageError(
			"This appointment is less than 2 hours away, so it can't be changed online. Please contact the salon.",
		);
	}
}

export async function describeAppointment(
	db: Db,
	appt: { staffId: string; serviceName: string; startAt: Date; endAt: Date },
	timezone: string,
) {
	const [member] = await db.select({ name: staff.name }).from(staff).where(eq(staff.id, appt.staffId));
	return {
		service: appt.serviceName,
		staff: member?.name ?? "",
		date: localDateOf(appt.startAt, timezone),
		time: formatLocalTime(appt.startAt, timezone),
		durationMin: Math.round((appt.endAt.getTime() - appt.startAt.getTime()) / 60_000),
	};
}