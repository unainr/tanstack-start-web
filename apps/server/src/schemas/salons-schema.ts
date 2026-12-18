import { z } from "zod";

export const agentModes = ["chat", "voice", "disabled"] as const;

const isValidTimezone = (tz: string) => {
  try {
    new Intl.DateTimeFormat("en", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
};

// "" from an empty form field becomes null, so the owner can clear a field
export const optionalText = (max: number) =>
  z.string().trim().max(max).transform((v) => v || null).nullish();

export const createSalonSchema = z.object({
  name: z.string().trim().min(2).max(80),
  logo: z.string().url().nullish(),
  logoFileId: z.string().min(1).nullish(),  
  description: optionalText(500),
  address: optionalText(200),
  phone: optionalText(30),
  email: z.string().trim().email().or(z.literal("")).transform((v) => v || null).nullish(),
  timezone: z.string().refine(isValidTimezone, "Invalid timezone").optional(),
  currency: z.string().length(3).transform((v) => v.toUpperCase()).optional(),
});

export const updateSalonSchema = createSalonSchema.partial();

export const agentModeSchema = z.object({ agentMode: z.enum(agentModes) });
export const publishSchema = z.object({ isPublished: z.boolean() });
export const salonIdParam = z.object({ id: z.string().min(1) });
export const slugParam = z.object({ slug: z.string().min(1) });

export type CreateSalonInput = z.infer<typeof createSalonSchema>;
