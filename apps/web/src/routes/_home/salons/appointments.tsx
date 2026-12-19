import { useState } from "react"
import { createFileRoute } from "@tanstack/react-router"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useAppointments, type AppointmentRange } from "#/modules/appointments/hooks/use-appointments"
import { useSalon } from "#/modules/salons/hooks/use-create-salons"
import { AppointmentCard } from "#/modules/appointments/ui/components/appointment-card"

export const Route = createFileRoute("/_home/salons/appointments")({
  validateSearch: (search: Record<string, unknown>) => ({
    salonId: typeof search.salonId === "string" ? search.salonId : "",
  }),
  component: AppointmentsPage,
})

const EMPTY: Record<AppointmentRange, string> = {
  upcoming: "No upcoming appointments yet.",
  past: "No past appointments.",
  cancelled: "No cancelled appointments.",
}

function AppointmentsPage() {
  const { salonId } = Route.useSearch()
  const [range, setRange] = useState<AppointmentRange>("upcoming")
  const { data: salon } = useSalon(salonId)
  const { data: appointments, isLoading, isError } = useAppointments(salonId, range)

  if (!salonId) return <p>Pick a salon first.</p>

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Appointments</h1>

      <Tabs value={range} onValueChange={(v) => setRange(v as AppointmentRange)}>
        <TabsList>
          <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
          <TabsTrigger value="past">Past</TabsTrigger>
          <TabsTrigger value="cancelled">Cancelled</TabsTrigger>
        </TabsList>
      </Tabs>

      {isLoading ? (
        <p>Loading...</p>
      ) : isError || !appointments ? (
        <p>Could not load appointments.</p>
      ) : appointments.length === 0 ? (
        <p className="text-muted-foreground">{EMPTY[range]}</p>
      ) : (
        <div className="space-y-3">
          {appointments.map((a) => (
            <AppointmentCard
              key={a.id}
              appointment={a}
              timezone={salon?.timezone ?? "Asia/Karachi"}
              currency={salon?.currency ?? "PKR"}
              canCancel={range === "upcoming"}
            />
          ))}
        </div>
      )}
    </div>
  )
}