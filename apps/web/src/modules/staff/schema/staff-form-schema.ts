import z from "zod"

// form UX only, the server validates everything again
export const staffFormSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(80),
  image: z.string().nullable(),
  imageFileId: z.string().nullable(),
  specialty: z.string().max(200, "Specialty must be at most 200 characters."),
  isActive: z.boolean(),
})

export type StaffFormValues = z.infer<typeof staffFormSchema>