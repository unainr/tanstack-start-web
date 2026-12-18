import { Pencil } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { StaffDialog } from "./staff-dialog"

import { useUpdateStaff } from "../../hooks/use-staff"
import { DeleteStaffButton } from "./delete-staff"

type StaffCardProps = {
  salonId: string
  member: {
    id: string
    name: string
    image: string | null
    imageFileId: string | null
    specialty: string | null
    isActive: boolean
  }
}

export function StaffCard({ salonId, member }: StaffCardProps) {
  const update = useUpdateStaff(member.id)

  const toggleActive = () =>
    update.mutate(
      { isActive: !member.isActive },
      {
        onSuccess: () => toast.success(member.isActive ? "Deactivated" : "Activated"),
        onError: (error) => toast.error(error.message),
      },
    )

  return (
    <Card>
      <CardHeader className="flex flex-row items-center gap-4">
        {member.image ? (
          <img src={member.image} alt={member.name} className="size-14 rounded-full border object-cover" />
        ) : (
          <div className="flex size-14 items-center justify-center rounded-full border bg-muted text-lg font-semibold">
            {member.name[0]?.toUpperCase()}
          </div>
        )}
        <div className="min-w-0">
          <CardTitle className="truncate">{member.name}</CardTitle>
          <CardDescription className="truncate">{member.specialty ?? "No specialty added"}</CardDescription>
        </div>
      </CardHeader>

      <CardContent>
        <Badge variant={member.isActive ? "default" : "secondary"}>
          {member.isActive ? "Active" : "Inactive"}
        </Badge>
      </CardContent>

      <CardFooter className="flex flex-wrap gap-2">
        <StaffDialog
          salonId={salonId}
          staffId={member.id}
          defaultValues={{
            name: member.name,
            image: member.image,
            imageFileId: member.imageFileId,
            specialty: member.specialty ?? "",
            isActive: member.isActive,
          }}
        >
          <Button size="sm"><Pencil className="mr-2 size-4" /> Edit</Button>
        </StaffDialog>

        <Button size="sm" variant="outline" onClick={toggleActive} disabled={update.isPending}>
          {member.isActive ? "Deactivate" : "Activate"}
        </Button>

        <DeleteStaffButton id={member.id} name={member.name} />
      </CardFooter>
    </Card>
  )
}