import z from "zod"

// the server still validates everything with zValidator, this is only for form UX
export const salonFormSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(80),
  logo: z.string().nullable(),
  logoFileId: z.string().nullable(),   // NEW
  description: z.string().max(500, "Description must be at most 500 characters."),
  address: z.string().max(200),
  phone: z.string().max(30),
  email: z.string().email("Enter a valid email.").or(z.literal("")),
  timezone: z.string().min(1),
  currency: z.string().length(3),
})

export type SalonFormValues = z.infer<typeof salonFormSchema>