import { Clock, Pencil } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { formatDuration, formatPrice } from "@/lib/format"
import { ServiceDialog } from "./service-dialog"

import { useUpdateService } from "../../hooks/use-services"
import { DeleteServiceButton } from "./delete-service"

type ServiceCardProps = {
  salonId: string
  currency: string
  service: {
    id: string
    name: string
    description: string | null
    priceMinor: number
    durationMin: number
    isActive: boolean
  }
}

export function ServiceCard({ salonId, currency, service }: ServiceCardProps) {
  const update = useUpdateService(service.id)

  const toggleActive = () =>
    update.mutate(
      { isActive: !service.isActive },
      {
        onSuccess: () => toast.success(service.isActive ? "Deactivated" : "Activated"),
        onError: (error) => toast.error(error.message),
      },
    )

  return (
    <Card>
      <CardHeader>
        <CardTitle className="truncate">{service.name}</CardTitle>
        <CardDescription className="line-clamp-2">
          {service.description ?? "No description added"}
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-wrap items-center gap-2">
        <span className="text-lg font-semibold">{formatPrice(service.priceMinor, currency)}</span>
        <Badge variant="outline">
          <Clock className="mr-1 size-3" /> {formatDuration(service.durationMin)}
        </Badge>
        <Badge variant={service.isActive ? "default" : "secondary"}>
          {service.isActive ? "Active" : "Inactive"}
        </Badge>
      </CardContent>

      <CardFooter className="flex flex-wrap gap-2">
        <ServiceDialog
          salonId={salonId}
          currency={currency}
          serviceId={service.id}
          defaultValues={{
            name: service.name,
            description: service.description ?? "",
            price: String(service.priceMinor / 100), // 150000 -> "1500"
            durationMin: String(service.durationMin),
            isActive: service.isActive,
          }}
        >
          <Button size="sm"><Pencil className="mr-2 size-4" /> Edit</Button>
        </ServiceDialog>

        <Button size="sm" variant="outline" onClick={toggleActive} disabled={update.isPending}>
          {service.isActive ? "Deactivate" : "Activate"}
        </Button>

        <DeleteServiceButton id={service.id} name={service.name} />
      </CardFooter>
    </Card>
  )
}