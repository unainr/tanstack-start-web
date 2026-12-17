import { Button } from '#/components/ui/button'
import { useSalons } from '#/modules/salons/hooks/use-create-salons'
import { SalonCard } from '#/modules/salons/ui/components/salon-card'
import { createFileRoute, Link } from '@tanstack/react-router'
import { Plus } from 'lucide-react'

export const Route = createFileRoute('/_home/salons/')({
  component: RouteComponent,
})

function RouteComponent() {
   const { data: salons, isLoading, isError } = useSalons()

  if (isLoading) return <p>Loading...</p>
  if (isError || !salons) return <p>Could not load your salons.</p>
  return  <div className="space-y-6">
      <div className="flex items-center justify-center">
        <h1 className="text-2xl font-semibold">Your salons</h1>
        <Button asChild>
          <Link to="/salons"><Plus className="mr-2 size-4" /> New salon</Link>
        </Button>
      </div>

      {salons.length === 0 ? (
        <p className="text-muted-foreground">You haven't created a salon yet.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {salons.map((salon) => (
            <SalonCard key={salon.id} salon={salon} />
          ))}
        </div>
      )}
    </div>
}
