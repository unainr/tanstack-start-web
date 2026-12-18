import { useTimeSlots } from '#/modules/time-slots/hooks/use-time-slots'
import { toFormValues } from '#/modules/time-slots/schema/time-slots-form-schema'
import { TimeSlotsForm } from '#/modules/time-slots/ui/components/time-slots-form'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_home/salons/slots')({
   validateSearch: (search: Record<string, unknown>) => ({
    salonId: typeof search.salonId === "string" ? search.salonId : "",
  }),
  component: RouteComponent,
})

function RouteComponent() {
    const { salonId } = Route.useSearch()
  const { data: rows, isLoading, isError } = useTimeSlots(salonId)

  if (!salonId) return <p>Pick a salon first.</p>
  if (isLoading) return <p>Loading...</p>
  if (isError || !rows) return <p>Could not load time slots.</p>
  return  <TimeSlotsForm
      key={JSON.stringify(rows)}   // remount with fresh defaults after a save
      salonId={salonId}
      defaultValues={toFormValues(rows)}
    />
}
