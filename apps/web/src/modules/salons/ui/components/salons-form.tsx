"use client";

import { useForm } from "@tanstack/react-form";

import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import {
	Field,
	FieldDescription,
	FieldError,
	FieldGroup,
	FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupText,
	InputGroupTextarea,
} from "@/components/ui/input-group";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { ImageUploader } from "#/components/image-upload";
import { salonFormSchema } from "../../schema/form-schema";
import { useCreateSalons, useUpdateSalon } from "../../hooks/use-create-salons";
import { toast } from "sonner";
import { useNavigate } from "@tanstack/react-router";

const TIMEZONES = [
	"Asia/Karachi",
	"Asia/Dubai",
	"Asia/Riyadh",
	"Europe/London",
	"America/New_York",
	"America/Los_Angeles",
	"Australia/Sydney",
];
const CURRENCIES = ["PKR", "USD", "GBP", "AED", "SAR", "EUR"];

export type SalonFormValues = {
	name: string;
	logo: string | null;
	logoFileId: string | null;
	description: string;
	address: string;
	phone: string;
	email: string;
	timezone: string;
	currency: string;
};

type SalonFormProps = {
	defaultValues?: Partial<SalonFormValues>;
	salonId?: string;
	title?: string;
	description?: string;
	submitLabel?: string;
};

export function SalonForm({
	defaultValues,
	title = "Create your salon", // NEW
	description = "Add your salon details. You can change them anytime.",
	submitLabel = "Create salon",
	salonId,
}: SalonFormProps) {
	const navigate = useNavigate();
	const { mutate, isPending } = useCreateSalons();
	const update = useUpdateSalon(salonId || "");
	const isEdit = Boolean(salonId);
	const form = useForm({
		defaultValues: {
			name: "",
			logo: null,
			logoFileId: null,
			description: "",
			address: "",
			phone: "",
			email: "",
			timezone: "Asia/Karachi",
			currency: "PKR",
			...defaultValues,
		} as SalonFormValues,
		validators: {
			onSubmit: salonFormSchema,
		},
		onSubmit: async ({ value }) => {
			if (salonId) {
				update.mutate(
					{ ...value },
					{
						onSuccess: () => {
							toast.success("Salon updated");
							form.reset(value); // keep the saved values, mark the form clean
              navigate({ to: "/salons" })   // back to the list
						},
					},
				);
			} else {
				mutate(value, {
					onSuccess: () => {
						toast.success("salon created successfully");
						form.reset();
            navigate({ to: "/salons" })   // back to the list
					},
				});
			}
		},
	});

	return (
		<Card className="w-full sm:max-w-xl">
			<CardHeader>
				<CardTitle>
					{title ?? (isEdit ? "Edit salon" : "Create your salon")}
				</CardTitle>
				<CardDescription>
					{description ??
						(isEdit
							? "Update your salon details."
							: "Add your salon details. You can change them anytime.")}
				</CardDescription>
			</CardHeader>

			<CardContent>
				<form
					id="salon-form"
					onSubmit={(e) => {
						e.preventDefault();
						form.handleSubmit();
					}}>
					<FieldGroup>
						{/* Logo */}
						<form.Field
							name="logo"
							children={(field) => (
								<Field>
									<FieldLabel>Logo (optional)</FieldLabel>
									{field.state.value ? (
										<div className="flex items-center gap-4">
											<img
												src={field.state.value}
												alt="Salon logo"
												className="size-20 rounded-lg border object-cover"
											/>
											<Button
												type="button"
												variant="outline"
												size="sm"
												onClick={() => {
													field.handleChange(null);
													form.setFieldValue("logoFileId", null);
												}}>
												Remove logo
											</Button>
										</div>
									) : (
										<ImageUploader
											multiple={false}
											folder="/salons"
											onUploaded={({ url, fileId }) => {
												field.handleChange(url);
												form.setFieldValue("logoFileId", fileId);
											}}
										/>
									)}
									<FieldDescription>
										A square image works best.
									</FieldDescription>
								</Field>
							)}
						/>

						{/* Name */}
						<form.Field
							name="name"
							children={(field) => {
								const isInvalid =
									field.state.meta.isTouched && !field.state.meta.isValid;
								return (
									<Field data-invalid={isInvalid}>
										<FieldLabel htmlFor={field.name}>Salon name</FieldLabel>
										<Input
											id={field.name}
											name={field.name}
											value={field.state.value}
											onBlur={field.handleBlur}
											onChange={(e) => field.handleChange(e.target.value)}
											aria-invalid={isInvalid}
											placeholder="Glow Studio"
											autoComplete="off"
										/>
										{isInvalid && (
											<FieldError errors={field.state.meta.errors} />
										)}
									</Field>
								);
							}}
						/>

						{/* Description */}
						<form.Field
							name="description"
							children={(field) => {
								const isInvalid =
									field.state.meta.isTouched && !field.state.meta.isValid;
								return (
									<Field data-invalid={isInvalid}>
										<FieldLabel htmlFor={field.name}>
											Description (optional)
										</FieldLabel>
										<InputGroup>
											<InputGroupTextarea
												id={field.name}
												name={field.name}
												value={field.state.value}
												onBlur={field.handleBlur}
												onChange={(e) => field.handleChange(e.target.value)}
												placeholder="Tell customers what makes your salon special."
												rows={4}
												className="min-h-24 resize-none"
												aria-invalid={isInvalid}
											/>
											<InputGroupAddon align="block-end">
												<InputGroupText className="tabular-nums">
													{field.state.value.length}/500 characters
												</InputGroupText>
											</InputGroupAddon>
										</InputGroup>
										{isInvalid && (
											<FieldError errors={field.state.meta.errors} />
										)}
									</Field>
								);
							}}
						/>

						{/* Address */}
						<form.Field
							name="address"
							children={(field) => {
								const isInvalid =
									field.state.meta.isTouched && !field.state.meta.isValid;
								return (
									<Field data-invalid={isInvalid}>
										<FieldLabel htmlFor={field.name}>Address</FieldLabel>
										<Input
											id={field.name}
											name={field.name}
											value={field.state.value}
											onBlur={field.handleBlur}
											onChange={(e) => field.handleChange(e.target.value)}
											aria-invalid={isInvalid}
											placeholder="Shop 4, Main Boulevard, Karachi"
											autoComplete="off"
										/>
										{isInvalid && (
											<FieldError errors={field.state.meta.errors} />
										)}
									</Field>
								);
							}}
						/>

						{/* Phone + Email */}
						<div className="grid gap-4 sm:grid-cols-2">
							<form.Field
								name="phone"
								children={(field) => {
									const isInvalid =
										field.state.meta.isTouched && !field.state.meta.isValid;
									return (
										<Field data-invalid={isInvalid}>
											<FieldLabel htmlFor={field.name}>
												Contact phone
											</FieldLabel>
											<Input
												id={field.name}
												name={field.name}
												type="tel"
												value={field.state.value}
												onBlur={field.handleBlur}
												onChange={(e) => field.handleChange(e.target.value)}
												aria-invalid={isInvalid}
												placeholder="+92 300 1234567"
												autoComplete="off"
											/>
											{isInvalid && (
												<FieldError errors={field.state.meta.errors} />
											)}
										</Field>
									);
								}}
							/>

							<form.Field
								name="email"
								children={(field) => {
									const isInvalid =
										field.state.meta.isTouched && !field.state.meta.isValid;
									return (
										<Field data-invalid={isInvalid}>
											<FieldLabel htmlFor={field.name}>
												Contact email (optional)
											</FieldLabel>
											<Input
												id={field.name}
												name={field.name}
												type="email"
												value={field.state.value}
												onBlur={field.handleBlur}
												onChange={(e) => field.handleChange(e.target.value)}
												aria-invalid={isInvalid}
												placeholder="hello@glowstudio.com"
												autoComplete="off"
											/>
											{isInvalid && (
												<FieldError errors={field.state.meta.errors} />
											)}
										</Field>
									);
								}}
							/>
						</div>

						{/* Timezone + Currency */}
						<div className="grid gap-4 sm:grid-cols-2">
							<form.Field
								name="timezone"
								children={(field) => {
									const isInvalid =
										field.state.meta.isTouched && !field.state.meta.isValid;
									return (
										<Field data-invalid={isInvalid}>
											<FieldLabel htmlFor={field.name}>Timezone</FieldLabel>
											<Select
												value={field.state.value}
												onValueChange={field.handleChange}>
												<SelectTrigger
													id={field.name}
													onBlur={field.handleBlur}
													aria-invalid={isInvalid}>
													<SelectValue />
												</SelectTrigger>
												<SelectContent>
													{TIMEZONES.map((tz) => (
														<SelectItem key={tz} value={tz}>
															{tz}
														</SelectItem>
													))}
												</SelectContent>
											</Select>
											<FieldDescription>
												Booking times use this timezone.
											</FieldDescription>
											{isInvalid && (
												<FieldError errors={field.state.meta.errors} />
											)}
										</Field>
									);
								}}
							/>

							<form.Field
								name="currency"
								children={(field) => {
									const isInvalid =
										field.state.meta.isTouched && !field.state.meta.isValid;
									return (
										<Field data-invalid={isInvalid}>
											<FieldLabel htmlFor={field.name}>Currency</FieldLabel>
											<Select
												value={field.state.value}
												onValueChange={field.handleChange}>
												<SelectTrigger
													id={field.name}
													onBlur={field.handleBlur}
													aria-invalid={isInvalid}>
													<SelectValue />
												</SelectTrigger>
												<SelectContent>
													{CURRENCIES.map((c) => (
														<SelectItem key={c} value={c}>
															{c}
														</SelectItem>
													))}
												</SelectContent>
											</Select>
											{isInvalid && (
												<FieldError errors={field.state.meta.errors} />
											)}
										</Field>
									);
								}}
							/>
						</div>
					</FieldGroup>
				</form>
			</CardContent>

			<CardFooter>
				<Field orientation="horizontal">
					<Button type="button" variant="outline" onClick={() => form.reset()}>
						Reset
					</Button>
					<Button type="submit" form="salon-form" disabled={isPending}>
						{isPending
							? "Saving..."
							: (submitLabel ?? (isEdit ? "Save changes" : "Create salon"))}
					</Button>
				</Field>
			</CardFooter>
		</Card>
	);
}
