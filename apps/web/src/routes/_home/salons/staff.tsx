// routes/_home/salons/$salonId/staff.tsx
import { createFileRoute } from "@tanstack/react-router"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useStaff } from "#/modules/staff/hooks/use-staff"
import { StaffDialog } from "#/modules/staff/ui/components/staff-dialog"
import { StaffCard } from "#/modules/staff/ui/components/staff-card"

export const Route = createFileRoute('/_home/salons/staff')({
   validateSearch: (search: Record<string, unknown>) => ({
    salonId: typeof search.salonId === "string" ? search.salonId : "",
  }),
  component: RouteComponent,
})

function RouteComponent() {
    const { salonId } = Route.useSearch()
  const { data: staff, isLoading, isError } = useStaff(salonId)
  if (!salonId) return <p>Pick a salon first.</p>
  if (isLoading) return <p>Loading...</p>
  if (isError || !staff) return <p>Could not load staff.</p>

  return  <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Staff</h1>
        <StaffDialog salonId={salonId}>
          <Button><Plus className="mr-2 size-4" /> Add staff</Button>
        </StaffDialog>
      </div>

      {staff.length === 0 ? (
        <p className="text-muted-foreground">No staff yet. Add your first team member.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {staff.map((member) => (
            <StaffCard key={member.id} salonId={salonId} member={member} />
          ))}
        </div>
      )}
    </div>
}
