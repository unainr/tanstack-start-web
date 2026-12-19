import { Phone, Scissors, User } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"

import { CancelAppointmentButton } from "./cancel-appointment-button"
import { formatPrice } from "#/lib/format"
import { formatDateTime } from "#/lib/utils"

type AppointmentCardProps = {
  timezone: string
  currency: string
  appointment: {
    id: string
    startAt: string
    status: "confirmed" | "cancelled"
    customerName: string
    customerPhone: string
    serviceName: string
    priceMinor: number
    staffName: string
  }
  canCancel: boolean
}

export function AppointmentCard({ appointment: a, timezone, currency, canCancel }: AppointmentCardProps) {
  return (
    <Card className="py-0">
      <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4">
        <div className="space-y-1">
          <p className="font-semibold">{formatDateTime(a.startAt, timezone)}</p>
          <p className="flex items-center gap-2 text-sm">
            <Scissors className="size-4 text-muted-foreground" />
            {a.serviceName} · {formatPrice(a.priceMinor, currency)}
          </p>
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <User className="size-4" /> with {a.staffName}
          </p>
        </div>

        <div className="space-y-1 text-sm">
          <p className="font-medium">{a.customerName}</p>
          <a href={`tel:${a.customerPhone}`} className="flex items-center gap-2 text-muted-foreground hover:text-foreground">
            <Phone className="size-4" /> {a.customerPhone}
          </a>
        </div>

        <div className="flex items-center gap-2">
          {a.status === "cancelled" && <Badge variant="secondary">Cancelled</Badge>}
          {canCancel && <CancelAppointmentButton id={a.id} customerName={a.customerName} />}
        </div>
      </CardContent>
    </Card>
  )
}