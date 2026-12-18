

import { useForm } from "@tanstack/react-form"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { ImageUploader } from "#/components/image-upload"
import { staffFormSchema, type StaffFormValues } from "../../schema/staff-form-schema"
import { useCreateStaff, useUpdateStaff } from "../../hooks/use-staff"

type StaffFormProps = {
  salonId: string
  staffId?: string                         // set = edit mode
  defaultValues?: Partial<StaffFormValues>
  onDone?: () => void                      // e.g. close the dialog
}

export function StaffForm({ salonId, staffId, defaultValues, onDone }: StaffFormProps) {
  const isEdit = Boolean(staffId)
  const create = useCreateStaff()
  const update = useUpdateStaff(staffId ?? "")
  const isPending = create.isPending || update.isPending

  const form = useForm({
    defaultValues: {
      name: "",
      image: null,
      imageFileId: null,
      specialty: "",
      isActive: true,
      ...defaultValues,
    } as StaffFormValues,
    validators: { onSubmit: staffFormSchema },
    onSubmit: async ({ value }) => {
      if (staffId) {
        update.mutate(value, {
          onSuccess: () => {
            toast.success("Staff member updated")
            onDone?.()
          },
          onError: (error) => toast.error(error.message),
        })
      } else {
        create.mutate({ salonId, ...value }, {
          onSuccess: () => {
            toast.success("Staff member added")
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
      id="staff-form"
      onSubmit={(e) => {
        e.preventDefault()
        form.handleSubmit()
      }}
    >
      <FieldGroup>
        {/* Photo */}
        <form.Field
          name="image"
          children={(field) => (
            <Field>
              <FieldLabel>Photo (optional)</FieldLabel>
              {field.state.value ? (
                <div className="flex items-center gap-4">
                  <img
                    src={field.state.value}
                    alt="Staff photo"
                    className="size-20 rounded-full border object-cover"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      field.handleChange(null)
                      form.setFieldValue("imageFileId", null)
                    }}
                  >
                    Remove photo
                  </Button>
                </div>
              ) : (
                <ImageUploader
                  multiple={false}
                  folder="/staff"
                  onUploaded={({ url, fileId }) => {
                    field.handleChange(url)
                    form.setFieldValue("imageFileId", fileId)
                  }}
                />
              )}
            </Field>
          )}
        />

        {/* Name */}
        <form.Field
          name="name"
          children={(field) => {
            const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Name</FieldLabel>
                <Input
                  id={field.name}
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  aria-invalid={isInvalid}
                  placeholder="Sara Khan"
                  autoComplete="off"
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            )
          }}
        />

        {/* Specialty */}
        <form.Field
          name="specialty"
          children={(field) => {
            const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Specialty (optional)</FieldLabel>
                <Input
                  id={field.name}
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  aria-invalid={isInvalid}
                  placeholder="Bridal makeup, hair color"
                  autoComplete="off"
                />
                <FieldDescription>The AI receptionist tells customers this.</FieldDescription>
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            )
          }}
        />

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

        <Button type="submit" form="staff-form" disabled={isPending}>
          {isPending ? "Saving..." : isEdit ? "Save changes" : "Add staff member"}
        </Button>
      </FieldGroup>
    </form>
  )
}