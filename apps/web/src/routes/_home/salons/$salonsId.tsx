import { useSalon } from '#/modules/salons/hooks/use-create-salons'
import { SalonForm } from '#/modules/salons/ui/components/salons-form'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_home/salons/$salonsId')({
  component: RouteComponent,
})

function RouteComponent() {
  const {salonsId} = Route.useParams()
  const { data: salon, isLoading, isError } = useSalon(salonsId)
    if (isLoading) return <p>Loading...</p>
  if (isError || !salon) return <p>Salon not found.</p>
  return <div className='flex flex-col items-center justify-center max-h-screen'>
     <SalonForm
      key={salon.id}
      salonId={salon.id}
      defaultValues={{
        name: salon.name,
        logo: salon.logo,
        description: salon.description ?? "",
        address: salon.address ?? "",
        phone: salon.phone ?? "",
        email: salon.email ?? "",
        timezone: salon.timezone,
        currency: salon.currency,
      }}
    />
  </div>
}
