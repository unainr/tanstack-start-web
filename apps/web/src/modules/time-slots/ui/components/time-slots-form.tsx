

import { useForm } from "@tanstack/react-form"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle,
} from "@/components/ui/card"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import {
  DAY_LABELS, SLOT_LENGTHS, timeSlotsFormSchema, type TimeSlotsFormValues,
} from "../../schema/time-slots-form-schema"
import { useSaveTimeSlots } from "../../hooks/use-time-slots"

type TimeSlotsFormProps = {
  salonId: string
  defaultValues: TimeSlotsFormValues
}

export function TimeSlotsForm({ salonId, defaultValues }: TimeSlotsFormProps) {
  const save = useSaveTimeSlots()

  const form = useForm({
    defaultValues,
    validators: { onSubmit: timeSlotsFormSchema },
    onSubmit: async ({ value }) => {
      save.mutate(
        {
          salonId,
          slotLengthMin: Number(value.slotLengthMin),
          days: value.days
            .filter((d) => d.enabled)
            .map(({ dayOfWeek, startTime, endTime }) => ({ dayOfWeek, startTime, endTime })),
        },
        {
          onSuccess: () => toast.success("Time slots saved"),
          onError: (error) => toast.error(error.message),
        },
      )
    },
  })

  return (
    <Card className="w-full sm:max-w-2xl">
      <CardHeader>
        <CardTitle>Booking time slots</CardTitle>
        <CardDescription>
          Set the days and hours customers can book. The AI receptionist only offers times inside these hours.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form
          id="time-slots-form"
          onSubmit={(e) => {
            e.preventDefault()
            form.handleSubmit()
          }}
        >
          <FieldGroup>
            {/* Slot length */}
            <form.Field
              name="slotLengthMin"
              children={(field) => (
                <Field>
                  <FieldLabel htmlFor={field.name}>A booking can start every</FieldLabel>
                  <Select value={field.state.value} onValueChange={field.handleChange}>
                    <SelectTrigger id={field.name} className="sm:w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {SLOT_LENGTHS.map((m) => (
                        <SelectItem key={m} value={m}>{m} minutes</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FieldDescription>
                    With 30 minutes, customers see start times like 10:00, 10:30, 11:00.
                  </FieldDescription>
                </Field>
              )}
            />

            {/* Weekly schedule */}
            <form.Field
              name="days"
              children={(field) => {
                const update = (i: number, patch: Partial<TimeSlotsFormValues["days"][number]>) =>
                  field.handleChange(field.state.value.map((d, idx) => (idx === i ? { ...d, ...patch } : d)))

                return (
                  <div className="space-y-3">
                    {field.state.value.map((day, i) => {
                      const invalid = day.enabled && day.endTime <= day.startTime
                      return (
                        <div key={day.dayOfWeek} className="rounded-lg border p-3">
                          <div className="flex flex-wrap items-center gap-3">
                            <Switch
                              id={`day-${day.dayOfWeek}`}
                              checked={day.enabled}
                              onCheckedChange={(enabled) => update(i, { enabled })}
                            />
                            <label htmlFor={`day-${day.dayOfWeek}`} className="w-24 font-medium">
                              {DAY_LABELS[day.dayOfWeek]}
                            </label>

                            {day.enabled ? (
                              <div className="flex items-center gap-2">
                                <Input
                                  type="time"
                                  className="w-32"
                                  value={day.startTime}
                                  onChange={(e) => update(i, { startTime: e.target.value })}
                                  aria-invalid={invalid}
                                />
                                <span className="text-muted-foreground">to</span>
                                <Input
                                  type="time"
                                  className="w-32"
                                  value={day.endTime}
                                  onChange={(e) => update(i, { endTime: e.target.value })}
                                  aria-invalid={invalid}
                                />
                              </div>
                            ) : (
                              <span className="text-sm text-muted-foreground">Closed</span>
                            )}
                          </div>
                          {invalid && (
                            <p className="mt-2 text-sm text-destructive">
                              Closing time must be after opening time.
                            </p>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )
              }}
            />
          </FieldGroup>
        </form>
      </CardContent>

      <CardFooter>
        <Field orientation="horizontal">
          <Button type="button" variant="outline" onClick={() => form.reset()}>
            Reset
          </Button>
          <Button type="submit" form="time-slots-form" disabled={save.isPending}>
            {save.isPending ? "Saving..." : "Save time slots"}
          </Button>
        </Field>
      </CardFooter>
    </Card>
  )
}