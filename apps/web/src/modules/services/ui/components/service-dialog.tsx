import { useState, type ReactNode } from "react"
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog"

import type { ServiceFormValues } from "../../schema/service-form-schema"
import { ServiceForm } from "./services-form"

type ServiceDialogProps = {
  salonId: string
  currency: string
  serviceId?: string
  defaultValues?: Partial<ServiceFormValues>
  children: ReactNode
}

export function ServiceDialog({ salonId, currency, serviceId, defaultValues, children }: ServiceDialogProps) {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{serviceId ? "Edit service" : "Add service"}</DialogTitle>
          <DialogDescription>
            The AI receptionist tells customers these prices and durations.
          </DialogDescription>
        </DialogHeader>
        <ServiceForm
          salonId={salonId}
          currency={currency}
          serviceId={serviceId}
          defaultValues={defaultValues}
          onDone={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  )
}