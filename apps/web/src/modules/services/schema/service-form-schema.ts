import z from "zod"

// form UX only, the server validates everything again
export const serviceFormSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(80),
  description: z.string().max(300, "Description must be at most 300 characters."),
  price: z
    .string()
    .refine((v) => v.trim() !== "" && !Number.isNaN(Number(v)) && Number(v) >= 0, "Enter a valid price."),
  durationMin: z
    .string()
    .refine(
      (v) => Number.isInteger(Number(v)) && Number(v) >= 5 && Number(v) <= 480,
      "Duration must be between 5 and 480 minutes.",
    ),
  isActive: z.boolean(),
})

export type ServiceFormValues = z.infer<typeof serviceFormSchema>