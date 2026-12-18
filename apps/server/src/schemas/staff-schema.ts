import { z } from "zod";
import { optionalText } from "./salons-schema";


export const createStaffSchema = z.object({
	salonId: z.string().min(1),
	name: z.string().trim().min(2).max(80),
	image: z.string().url().nullish(),
	imageFileId: z.string().min(1).nullish(),
	specialty: optionalText(200), // what the agent tells customers: "Bridal makeup, hair color"
	isActive: z.boolean().optional(),
});

// salonId can't change after creation
export const updateStaffSchema = createStaffSchema.omit({ salonId: true }).partial();

export const staffIdParam = z.object({ id: z.string().min(1) });
export const staffListQuery = z.object({ salonId: z.string().min(1) });