import { useState } from "react"
import { CalendarClock } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"

import { useAppointmentSlots, useRescheduleAppointment } from "../../hooks/use-appointments"
import { formatDateTime, localDate } from "#/lib/utils"

type Props = {
  salonName: string
  timezone: string
  appointment: { id: string; startAt: string; customerName: string; customerPhone: string }
}

export function RescheduleDialog({ appointment, salonName, timezone }: Props) {
  const [open, setOpen] = useState(false)
  const [date, setDate] = useState(() => localDate(appointment.startAt, timezone))
  const [start, setStart] = useState<string | null>(null)

  const today = localDate(new Date().toISOString(), timezone)
  const { data, isLoading, isError, error } = useAppointmentSlots(appointment.id, open ? date : "")
  const reschedule = useRescheduleAppointment(appointment.id)

  const chosen = data?.slots.find((s) => s.start === start)

  const onOpenChange = (next: boolean) => {
    setOpen(next)
    if (next) {
      setDate(localDate(appointment.startAt, timezone))
      setStart(null)
    }
  }

  const confirm = () => {
    if (!start) return
    reschedule.mutate(
      { start },
      {
        onSuccess: (res) => {
          const when = formatDateTime(res.startAt, timezone)
          const digits = appointment.customerPhone.replace(/\D/g, "")
          const text = `Hi ${appointment.customerName}, your appointment at ${salonName} has been moved to ${when}. See you then!`
          toast.success(`Moved to ${when}`, {
            action: digits
              ? {
                  label: "Message customer",
                  onClick: () =>
                    window.open(`https://wa.me/${digits}?text=${encodeURIComponent(text)}`, "_blank"),
                }
              : undefined,
          })
          setOpen(false)
        },
        onError: (e) => toast.error(e.message),
      },
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">
          <CalendarClock className="mr-2 size-4" /> Reschedule
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Reschedule appointment</DialogTitle>
          <DialogDescription>
            {appointment.customerName} is booked for {formatDateTime(appointment.startAt, timezone)}.
            Pick a new time. The customer isn't notified automatically.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="reschedule-date" className="text-sm font-medium">New date</label>
            <Input
              id="reschedule-date"
              type="date"
              min={today}
              value={date}
              onChange={(e) => {
                setDate(e.target.value)
                setStart(null)
              }}
            />
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium">Available times</p>
            {isLoading ? (
              <p className="text-sm text-muted-foreground">Loading times...</p>
            ) : isError ? (
              <p className="text-sm text-destructive">{error.message}</p>
            ) : !data || data.slots.length === 0 ? (
              <p className="text-sm text-muted-foreground">No free times on this day. Try another date.</p>
            ) : (
              <div className="grid grid-cols-4 gap-2">
                {data.slots.map((s) => (
                  <Button
                    key={s.start}
                    type="button"
                    size="sm"
                    variant={start === s.start ? "default" : "outline"}
                    onClick={() => setStart(s.start)}
                  >
                    {s.label}
                  </Button>
                ))}
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={confirm} disabled={!start || reschedule.isPending}>
            {reschedule.isPending ? "Saving..." : chosen ? `Move to ${chosen.label}` : "Pick a time"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}