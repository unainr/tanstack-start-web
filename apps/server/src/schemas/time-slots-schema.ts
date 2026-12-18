import { z } from "zod";

const hhmm = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use a valid time (HH:MM)");

export const SLOT_LENGTHS = [10, 15, 20, 30, 45, 60, 90, 120];

export const saveTimeSlotsSchema = z
	.object({
		salonId: z.string().min(1),
		slotLengthMin: z.number().int().refine((v) => SLOT_LENGTHS.includes(v), "Invalid slot length"),
		days: z
			.array(
				z.object({
					dayOfWeek: z.number().int().min(0).max(6), // 0 = Sunday
					startTime: hhmm,
					endTime: hhmm,
				}),
			)
			.max(7),
	})
	.superRefine((val, ctx) => {
		const seen = new Set<number>();
		for (const d of val.days) {
			if (seen.has(d.dayOfWeek)) {
				ctx.addIssue({ code: "custom", message: "Each day can only appear once" });
			}
			seen.add(d.dayOfWeek);
			if (d.endTime <= d.startTime) {
				ctx.addIssue({ code: "custom", message: "Closing time must be after opening time" });
			}
		}
	});

export const timeSlotsQuery = z.object({ salonId: z.string().min(1) });