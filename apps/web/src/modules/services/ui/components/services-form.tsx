

import { useForm } from "@tanstack/react-form"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { serviceFormSchema, type ServiceFormValues } from "../../schema/service-form-schema"
import { useCreateService, useUpdateService } from "../../hooks/use-services"

type ServiceFormProps = {
  salonId: string
  currency: string
  serviceId?: string                        // set = edit mode
  defaultValues?: Partial<ServiceFormValues>
  onDone?: () => void
}

export function ServiceForm({ salonId, currency, serviceId, defaultValues, onDone }: ServiceFormProps) {
  const isEdit = Boolean(serviceId)
  const create = useCreateService()
  const update = useUpdateService(serviceId ?? "")
  const isPending = create.isPending || update.isPending

  const form = useForm({
    defaultValues: {
      name: "",
      description: "",
      price: "",
      durationMin: "30",
      isActive: true,
      ...defaultValues,
    } as ServiceFormValues,
    validators: { onSubmit: serviceFormSchema },
    onSubmit: async ({ value }) => {
      const payload = {
        name: value.name,
        description: value.description,
        priceMinor: Math.round(Number(value.price) * 100), // 1500 -> 150000
        durationMin: Number(value.durationMin),
        isActive: value.isActive,
      }

      if (serviceId) {
        update.mutate(payload, {
          onSuccess: () => {
            toast.success("Service updated")
            onDone?.()
          },
          onError: (error) => toast.error(error.message),
        })
      } else {
        create.mutate({ salonId, ...payload }, {
          onSuccess: () => {
            toast.success("Service added")
            form.reset()
            onDone?.()
          },
          onError: (error) => toast.error(error.message),
        })
      }
    },
  })

  return (
    <form
      id="service-form"
      onSubmit={(e) => {
        e.preventDefault()
        form.handleSubmit()
      }}
    >
      <FieldGroup>
        {/* Name */}
        <form.Field
          name="name"
          children={(field) => {
            const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Service name</FieldLabel>
                <Input
                  id={field.name}
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  aria-invalid={isInvalid}
                  placeholder="Haircut"
                  autoComplete="off"
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            )
          }}
        />

        {/* Description */}
        <form.Field
          name="description"
          children={(field) => {
            const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Description (optional)</FieldLabel>
                <Input
                  id={field.name}
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  aria-invalid={isInvalid}
                  placeholder="Wash, cut and blow dry"
                  autoComplete="off"
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            )
          }}
        />

        {/* Price + Duration */}
        <div className="grid gap-4 sm:grid-cols-2">
          <form.Field
            name="price"
            children={(field) => {
              const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor={field.name}>Price ({currency})</FieldLabel>
                  <Input
                    id={field.name}
                    name={field.name}
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step="any"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    aria-invalid={isInvalid}
                    placeholder="1500"
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              )
            }}
          />

          <form.Field
            name="durationMin"
            children={(field) => {
              const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor={field.name}>Duration (minutes)</FieldLabel>
                  <Input
                    id={field.name}
                    name={field.name}
                    type="number"
                    inputMode="numeric"
                    min={5}
                    step={5}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    aria-invalid={isInvalid}
                    placeholder="30"
                  />
                  <FieldDescription>Used to work out free time slots.</FieldDescription>
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              )
            }}
          />
        </div>

        {/* Active */}
        <form.Field
          name="isActive"
          children={(field) => (
            <Field orientation="horizontal">
              <Switch
                id={field.name}
                checked={field.state.value}
                onCheckedChange={field.handleChange}
              />
              <FieldLabel htmlFor={field.name}>Available for booking</FieldLabel>
            </Field>
          )}
        />

        <Button type="submit" form="service-form" disabled={isPending}>
          {isPending ? "Saving..." : isEdit ? "Save changes" : "Add service"}
        </Button>
      </FieldGroup>
    </form>
  )
}