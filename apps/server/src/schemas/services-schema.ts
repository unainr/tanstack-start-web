import { z } from "zod";
import { optionalText } from "./salons-schema";

export const createServiceSchema = z.object({
	salonId: z.string().min(1),
	name: z.string().trim().min(2).max(80),
	description: optionalText(300),
	priceMinor: z.number().int().min(0).max(100_000_000), // 150000 = PKR 1,500
	durationMin: z.number().int().min(5).max(480),
	isActive: z.boolean().optional(),
});

export const updateServiceSchema = createServiceSchema.omit({ salonId: true }).partial();

export const serviceIdParam = z.object({ id: z.string().min(1) });
export const serviceListQuery = z.object({ salonId: z.string().min(1) });