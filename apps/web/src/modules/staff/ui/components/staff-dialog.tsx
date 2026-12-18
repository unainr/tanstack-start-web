import { useState, type ReactNode } from "react"
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog"
import { StaffForm } from "./staff-form"
import type { StaffFormValues } from "../../schema/staff-form-schema"

type StaffDialogProps = {
  salonId: string
  staffId?: string
  defaultValues?: Partial<StaffFormValues>
  children: ReactNode                // the trigger button
}

export function StaffDialog({ salonId, staffId, defaultValues, children }: StaffDialogProps) {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{staffId ? "Edit staff member" : "Add staff member"}</DialogTitle>
          <DialogDescription>
            Customers can ask the AI receptionist who works here.
          </DialogDescription>
        </DialogHeader>
        <StaffForm
          salonId={salonId}
          staffId={staffId}
          defaultValues={defaultValues}
          onDone={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  )
}