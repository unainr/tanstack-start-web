import z from "zod"

export const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0] // Monday first, Sunday last
export const DAY_LABELS: Record<number, string> = {
  0: "Sunday", 1: "Monday", 2: "Tuesday", 3: "Wednesday",
  4: "Thursday", 5: "Friday", 6: "Saturday",
}
export const SLOT_LENGTHS = ["10", "15", "20", "30", "45", "60", "90", "120"]

const hhmm = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use a valid time.")

// form UX only, the server validates everything again
export const timeSlotsFormSchema = z
  .object({
    slotLengthMin: z.string(),
    days: z.array(
      z.object({
        dayOfWeek: z.number(),
        enabled: z.boolean(),
        startTime: hhmm,
        endTime: hhmm,
      }),
    ),
  })
  .superRefine((val, ctx) => {
    val.days.forEach((d, i) => {
      if (d.enabled && d.endTime <= d.startTime) {
        ctx.addIssue({
          code: "custom",
          path: ["days", i, "endTime"],
          message: "Closing time must be after opening time.",
        })
      }
    })
  })

export type TimeSlotsFormValues = z.infer<typeof timeSlotsFormSchema>

type Row = { dayOfWeek: number; startTime: string; endTime: string; slotLengthMin: number }

// turn DB rows into form values (DB times look like "10:00:00")
export function toFormValues(rows: Row[]): TimeSlotsFormValues {
  const byDay = new Map(rows.map((r) => [r.dayOfWeek, r]))
  const firstTime = rows.length === 0 // new salon: suggest Mon to Sat, 10:00 to 19:00

  return {
    slotLengthMin: String(rows[0]?.slotLengthMin ?? 30),
    days: DAY_ORDER.map((day) => {
      const row = byDay.get(day)
      return row
        ? { dayOfWeek: day, enabled: true, startTime: row.startTime.slice(0, 5), endTime: row.endTime.slice(0, 5) }
        : { dayOfWeek: day, enabled: firstTime && day !== 0, startTime: "10:00", endTime: "19:00" }
    }),
  }
}