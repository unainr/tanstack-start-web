import { useSalon } from '#/modules/salons/hooks/use-create-salons'
import { AgentModeCard } from '#/modules/salons/ui/components/agent-mode-card'
import { PublishCard } from '#/modules/salons/ui/components/publish-card'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_home/salons/receptionist')({
    validateSearch: (search: Record<string, unknown>) => ({
    salonId: typeof search.salonId === "string" ? search.salonId : "",
    upgraded: search.upgraded === 1 || search.upgraded === "1" || search.upgraded === true,
  }),
  component: RouteComponent,
})

function RouteComponent() {
    const { salonId ,upgraded} = Route.useSearch()
  const { data: salon, isLoading, isError } = useSalon(salonId)

  if (!salonId) return <p>Pick a salon first.</p>
  if (isLoading) return <p>Loading...</p>
  if (isError || !salon) return <p>Could not load salon.</p>

  return <div className="space-y-6">
      <AgentModeCard salonId={salon.id} agentMode={salon.agentMode} confirming={upgraded} />
      <PublishCard salon={salon} />
    </div>
}
