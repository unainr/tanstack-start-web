"use client";

import type { ReactNode } from "react";
import { useForm } from "@tanstack/react-form";
import {
	Coins,
	Globe,
	ImageIcon,
	Loader2,
	Mail,
	MapPin,
	Phone,
	RotateCcw,
	Store,
	Trash2,
	type LucideIcon,
} from "lucide-react";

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
import { CURRENCIES, TIMEZONES, type SalonFormProps, type SalonFormValues } from "#/lib/utils";

// ---------- small UI helpers ----------

// a titled block of the form: icon tile + heading + fields
function Section({
	icon: Icon,
	title,
	description,
	children,
}: {
	icon: LucideIcon;
	title: string;
	description: string;
	children: ReactNode;
}) {
	return (
		<section className="space-y-5">
			<div className="flex items-center gap-3">
				<div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/15">
					<Icon className="size-4" />
				</div>
				<div>
					<h3 className="text-sm leading-none font-semibold">{title}</h3>
					<p className="mt-1.5 text-xs text-muted-foreground">{description}</p>
				</div>
			</div>
			<FieldGroup>{children}</FieldGroup>
		</section>
	);
}

// an Input with a leading icon
function IconInput({
	icon: Icon,
	className,
	...props
}: { icon: LucideIcon } & React.ComponentProps<typeof Input>) {
	return (
		<div className="relative">
			<Icon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
			<Input {...props} className={"pl-9 " + (className ?? "")} />
		</div>
	);
}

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
	const saving = isPending || update.isPending;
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
							navigate({ to: "/salons" }); // back to the list
						},
					},
				);
			} else {
				mutate(value, {
					onSuccess: () => {
						toast.success("salon created successfully");
						form.reset();
						navigate({ to: "/salons" }); // back to the list
					},
				});
			}
		},
	});

	return (
		<Card className="w-full gap-0 overflow-hidden p-0 shadow-sm">
			{/* header */}
			<CardHeader className="border-b bg-linear-to-b from-muted/50 to-transparent px-6 py-6">
				<div className="flex items-center gap-4">
					<div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
						<Store className="size-5" />
					</div>
					<div className="space-y-1">
						<CardTitle className="text-xl tracking-tight">
							{title ?? (isEdit ? "Edit salon" : "Create your salon")}
						</CardTitle>
						<CardDescription>
							{description ??
								(isEdit
									? "Update your salon details."
									: "Add your salon details. You can change them anytime.")}
						</CardDescription>
					</div>
				</div>
			</CardHeader>

			<CardContent className="px-6 py-8">
				<form
					id="salon-form"
					className="space-y-8"
					onSubmit={(e) => {
						e.preventDefault();
						form.handleSubmit();
					}}>
					{/* ---------- Branding ---------- */}
					<Section
						icon={ImageIcon}
						title="Branding"
						description="How your salon appears to customers.">
						{/* Logo */}
						<form.Field
							name="logo"
							children={(field) => (
								<Field>
									<FieldLabel>Logo (optional)</FieldLabel>
									{field.state.value ? (
										<div className="flex items-center gap-4 rounded-xl border bg-muted/30 p-3">
											<img
												src={field.state.value}
												alt="Salon logo"
												className="size-20 rounded-xl border bg-background object-cover shadow-sm"
											/>
											<div className="flex-1">
												<p className="text-sm font-medium">Logo uploaded</p>
												<p className="text-xs text-muted-foreground">
													Shown on your public booking page.
												</p>
											</div>
											<Button
												type="button"
												variant="outline"
												size="sm"
												onClick={() => {
													field.handleChange(null);
													form.setFieldValue("logoFileId", null);
												}}>
												<Trash2 />
												Remove
											</Button>
										</div>
									) : (
										<div className="rounded-xl border border-dashed bg-muted/30 p-4 transition-colors hover:bg-muted/50">
											<ImageUploader
												multiple={false}
												folder="/salons"
												onUploaded={({ url, fileId }) => {
													field.handleChange(url);
													form.setFieldValue("logoFileId", fileId);
												}}
											/>
										</div>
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
										<IconInput
											icon={Store}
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
								const length = field.state.value.length;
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
												<InputGroupText
													className={
														"tabular-nums " +
														(length > 500 ? "text-destructive" : "")
													}>
													{length}/500 characters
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
					</Section>

					<hr className="border-border" />

					{/* ---------- Contact ---------- */}
					<Section
						icon={MapPin}
						title="Contact & location"
						description="Where customers can find and reach you.">
						{/* Address */}
						<form.Field
							name="address"
							children={(field) => {
								const isInvalid =
									field.state.meta.isTouched && !field.state.meta.isValid;
								return (
									<Field data-invalid={isInvalid}>
										<FieldLabel htmlFor={field.name}>Address</FieldLabel>
										<IconInput
											icon={MapPin}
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
						<div className="grid gap-5 sm:grid-cols-2">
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
											<IconInput
												icon={Phone}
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
											<IconInput
												icon={Mail}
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
					</Section>

					<hr className="border-border" />

					{/* ---------- Regional ---------- */}
					<Section
						icon={Globe}
						title="Regional settings"
						description="Controls booking times and prices.">
						<div className="grid gap-5 sm:grid-cols-2">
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
													className="w-full"
													onBlur={field.handleBlur}
													aria-invalid={isInvalid}>
													<Globe className="size-4 text-muted-foreground" />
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
													className="w-full"
													onBlur={field.handleBlur}
													aria-invalid={isInvalid}>
													<Coins className="size-4 text-muted-foreground" />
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
											<FieldDescription>
												Used for service prices.
											</FieldDescription>
											{isInvalid && (
												<FieldError errors={field.state.meta.errors} />
											)}
										</Field>
									);
								}}
							/>
						</div>
					</Section>
				</form>
			</CardContent>

			{/* footer */}
			<CardFooter className="flex items-center justify-between gap-2 border-t bg-muted/40 px-6 py-4">
				<Button
					type="button"
					variant="ghost"
					className="text-muted-foreground"
					onClick={() => form.reset()}>
					<RotateCcw />
					Reset
				</Button>
				<Button type="submit" form="salon-form" disabled={saving}>
					{saving && <Loader2 className="animate-spin" />}
					{saving
						? "Saving..."
						: (submitLabel ?? (isEdit ? "Save changes" : "Create salon"))}
				</Button>
			</CardFooter>
		</Card>
	);
}