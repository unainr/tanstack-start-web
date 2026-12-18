import { Button } from '#/components/ui/button'
import { useSalon } from '#/modules/salons/hooks/use-create-salons'
import { useServices } from '#/modules/services/hooks/use-services'
import { ServiceCard } from '#/modules/services/ui/components/service-card'
import { ServiceDialog } from '#/modules/services/ui/components/service-dialog'
import { createFileRoute } from '@tanstack/react-router'
import { Plus } from 'lucide-react'

export const Route = createFileRoute('/_home/salons/services')({
    validateSearch: (search: Record<string, unknown>) => ({
    salonId: typeof search.salonId === "string" ? search.salonId : "",
  }),
  component: RouteComponent,
})

function RouteComponent() {
    const { salonId } = Route.useSearch()
  const { data: salon } = useSalon(salonId)
  const { data: services, isLoading, isError } = useServices(salonId)

  const currency = salon?.currency ?? "PKR"
    if (!salonId) return <p>Pick a salon first.</p>
  if (isLoading) return <p>Loading...</p>
  if (isError || !services) return <p>Could not load services.</p>
  return  <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Services</h1>
        <ServiceDialog salonId={salonId} currency={currency}>
          <Button><Plus className="mr-2 size-4" /> Add service</Button>
        </ServiceDialog>
      </div>

      {services.length === 0 ? (
        <p className="text-muted-foreground">No services yet. Add your first service.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <ServiceCard key={service.id} salonId={salonId} currency={currency} service={service} />
          ))}
        </div>
      )}
    </div>
}
