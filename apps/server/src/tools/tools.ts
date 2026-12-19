import { tool, type ToolSet } from "ai";
import { and, asc, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "../db";
import { services, staff } from "../db/schema";
import { AvailabilityError, getAvailableSlots } from "../services/availability";
import { BookingError, createBooking as bookAppointment } from "../services/booking";

import { formatLocalTime, localDateOf } from "../lib/time";
import { formatMoney, normalizePhone } from "../lib/utils";

type Db = ReturnType<typeof getDb>;

export type ChatContext = {
	db: Db;
	salonId: string;
	timezone: string;
	currency: string;
	sessionId: string;
};

export const toolSchemas = {
	getServices: z.object({}),
	getStaff: z.object({}),
	checkAvailability: z.object({
		serviceId: z.string().describe("id from getServices"),
		date: z
			.string()
			.regex(/^\d{4}-\d{2}-\d{2}$/)
			.describe("YYYY-MM-DD in the salon's timezone"),
		staffId: z.string().optional().describe("only if the customer asked for a specific person"),
	}),
	createBooking: z.object({
		serviceId: z.string(),
		start: z.string().describe("the exact `start` value of the chosen time from checkAvailability"),
		staffId: z.string().optional().describe("only if the customer chose a specific person"),
		customerName: z.string().min(2).max(80),
		customerPhone: z.string(),
		customerConfirmed: z
			.boolean()
			.describe("true only after the customer explicitly said yes to the final details"),
	}),
};

export type ToolName = keyof typeof toolSchemas;
type Input<K extends ToolName> = z.infer<(typeof toolSchemas)[K]>;

export const toolDescriptions: Record<ToolName, string> = {
	getServices:
		"List the salon's bookable services with price and duration. Call this before discussing services or prices.",
	getStaff: "List the salon's staff members and their specialties.",
	checkAvailability:
		"Get the real free start times for a service on one date. Never suggest a time that did not come from this tool.",
	createBooking:
		"Create the appointment. Only call after the customer clearly confirmed service, staff, date, time, name and phone.",
};

async function sha256Hex(text: string) {
	const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
	return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

// the actual logic, used by both the chat agent and the voice webhook
export function createToolHandlers(ctx: ChatContext) {
	const { db, salonId, timezone, currency, sessionId } = ctx;

	return {
		getServices: async () => {
			const rows = await db
				.select({
					id: services.id,
					name: services.name,
					description: services.description,
					priceMinor: services.priceMinor,
					durationMin: services.durationMin,
				})
				.from(services)
				.where(and(eq(services.salonId, salonId), eq(services.isActive, true)))
				.orderBy(asc(services.createdAt));
			return rows.map((r) => ({
				id: r.id,
				name: r.name,
				description: r.description,
				price: formatMoney(r.priceMinor, currency),
				durationMin: r.durationMin,
			}));
		},

		getStaff: async () =>
			db
				.select({ id: staff.id, name: staff.name, specialty: staff.specialty })
				.from(staff)
				.where(and(eq(staff.salonId, salonId), eq(staff.isActive, true)))
				.orderBy(asc(staff.createdAt)),

		checkAvailability: async (input: Input<"checkAvailability">) => {
			try {
				const r = await getAvailableSlots(db, { salonId, ...input });
				return {
					date: r.date,
					durationMin: r.durationMin,
					price: formatMoney(r.priceMinor, currency),
					times: r.slots.map((s) => ({ time: s.label, start: s.start })),
				};
			} catch (error) {
				if (error instanceof AvailabilityError) return { error: error.message };
				throw error;
			}
		},

		createBooking: async (input: Input<"createBooking">) => {
			if (input.customerConfirmed !== true) {
				return {
					error:
						"The customer has not confirmed yet. Read back the details and wait for a clear yes before booking.",
				};
			}
			const phone = normalizePhone(input.customerPhone);
			if (!phone) {
				return { error: "That phone number doesn't look valid. Ask the customer to repeat it." };
			}
			try {
				const { appointment } = await bookAppointment(db, {
					salonId,
					serviceId: input.serviceId,
					staffId: input.staffId,
					start: input.start,
					customerName: input.customerName.trim(),
					customerPhone: phone,
					// same session + service + time = same key, so a retry can't double-book
					idempotencyKey: await sha256Hex(`${sessionId}|${input.serviceId}|${input.start}`),
				});
				const [member] = await db
					.select({ name: staff.name })
					.from(staff)
					.where(eq(staff.id, appointment.staffId));
				return {
					success: true,
					service: appointment.serviceName,
					staff: member?.name ?? "",
					date: localDateOf(appointment.startAt, timezone),
					time: formatLocalTime(appointment.startAt, timezone),
					price: formatMoney(appointment.priceMinor, currency),
				};
			} catch (error) {
				if (error instanceof BookingError) return { error: error.message };
				console.error("createBooking tool failed", error);
				return { error: "Something went wrong. Ask the customer to try again or contact the salon." };
			}
		},
	};
}

// chat agent (Vercel AI SDK)
export function createBookingTools(ctx: ChatContext): ToolSet {
	const h = createToolHandlers(ctx);
	return {
		getServices: tool({
			description: toolDescriptions.getServices,
			inputSchema: toolSchemas.getServices,
			execute: h.getServices,
		}),
		getStaff: tool({
			description: toolDescriptions.getStaff,
			inputSchema: toolSchemas.getStaff,
			execute: h.getStaff,
		}),
		checkAvailability: tool({
			description: toolDescriptions.checkAvailability,
			inputSchema: toolSchemas.checkAvailability,
			execute: h.checkAvailability,
		}),
		createBooking: tool({
			description: toolDescriptions.createBooking,
			inputSchema: toolSchemas.createBooking,
			execute: h.createBooking,
		}),
	};
}