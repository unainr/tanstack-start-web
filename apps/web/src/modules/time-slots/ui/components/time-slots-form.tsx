import { useForm } from "@tanstack/react-form";
import { Clock, Loader2, RotateCcw } from "lucide-react";
import { toast } from "sonner";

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
	FieldGroup,
	FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { useSaveTimeSlots } from "../../hooks/use-time-slots";
import {
	DAY_LABELS,
	SLOT_LENGTHS,
	timeSlotsFormSchema,
	type TimeSlotsFormValues,
} from "../../schema/time-slots-form-schema";

type TimeSlotsFormProps = {
	salonId: string;
	defaultValues: TimeSlotsFormValues;
};

export function TimeSlotsForm({ salonId, defaultValues }: TimeSlotsFormProps) {
	const save = useSaveTimeSlots();

	const form = useForm({
		defaultValues,
		validators: { onSubmit: timeSlotsFormSchema },
		onSubmit: async ({ value }) => {
			save.mutate(
				{
					salonId,
					slotLengthMin: Number(value.slotLengthMin),
					days: value.days
						.filter((d) => d.enabled)
						.map(({ dayOfWeek, startTime, endTime }) => ({
							dayOfWeek,
							startTime,
							endTime,
						})),
				},
				{
					onSuccess: () => toast.success("Time slots saved"),
					onError: (error) => toast.error(error.message),
				},
			);
		},
	});

	return (
		<Card className="w-full max-w-3xl gap-0 overflow-hidden p-0">
			<CardHeader className="border-b bg-linear-to-b from-muted/50 to-transparent px-6 py-5">
				<div className="flex items-center gap-3">
					<div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/15">
						<Clock className="size-4" />
					</div>
					<div>
						<CardTitle className="text-lg">Booking time slots</CardTitle>
						<CardDescription>
							Set the days and hours customers can book. Your AI receptionist
							only offers times inside these hours.
						</CardDescription>
					</div>
				</div>
			</CardHeader>

			<CardContent className="px-6 py-6">
				<form
					id="time-slots-form"
					onSubmit={(e) => {
						e.preventDefault();
						form.handleSubmit();
					}}
				>
					<FieldGroup>
						{/* Slot length */}
						<form.Field
							name="slotLengthMin"
							children={(field) => (
								<Field className="rounded-xl border bg-muted/30 p-4">
									<div className="flex flex-wrap items-center justify-between gap-3">
										<div className="space-y-0.5">
											<FieldLabel htmlFor={field.name}>
												Booking interval
											</FieldLabel>
											<FieldDescription>
												With 30 minutes, customers see times like 10:00, 10:30,
												11:00.
											</FieldDescription>
										</div>
										<Select
											value={field.state.value}
											onValueChange={field.handleChange}
										>
											<SelectTrigger
												id={field.name}
												className="w-full bg-background sm:w-44"
											>
												<SelectValue />
											</SelectTrigger>
											<SelectContent>
												{SLOT_LENGTHS.map((m) => (
													<SelectItem key={m} value={m}>
														Every {m} min
													</SelectItem>
												))}
											</SelectContent>
										</Select>
									</div>
								</Field>
							)}
						/>

						{/* Weekly schedule */}
						<form.Field
							name="days"
							children={(field) => {
								const update = (
									i: number,
									patch: Partial<TimeSlotsFormValues["days"][number]>,
								) =>
									field.handleChange(
										field.state.value.map((d, idx) =>
											idx === i ? { ...d, ...patch } : d,
										),
									);

								return (
									<div className="space-y-2.5">
										{field.state.value.map((day, i) => {
											const invalid =
												day.enabled && day.endTime <= day.startTime;
											return (
												<div
													key={day.dayOfWeek}
													className={cn(
														"rounded-xl border p-3.5 transition-colors",
														day.enabled
															? "border-border bg-card"
															: "border-dashed bg-muted/20",
														invalid && "border-destructive/50",
													)}
												>
													<div className="flex flex-wrap items-center justify-between gap-3">
														<div className="flex items-center gap-3">
															<Switch
																id={`day-${day.dayOfWeek}`}
																checked={day.enabled}
																onCheckedChange={(enabled) =>
																	update(i, { enabled })
																}
															/>
															<label
																htmlFor={`day-${day.dayOfWeek}`}
																className={cn(
																	"w-24 cursor-pointer text-sm font-medium",
																	!day.enabled && "text-muted-foreground",
																)}
															>
																{DAY_LABELS[day.dayOfWeek]}
															</label>
														</div>

														{day.enabled ? (
															<div className="flex items-center gap-2">
																<Input
																	type="time"
																	className="w-32 tabular-nums"
																	value={day.startTime}
																	onChange={(e) =>
																		update(i, { startTime: e.target.value })
																	}
																	aria-invalid={invalid}
																/>
																<span className="text-xs text-muted-foreground">
																	to
																</span>
																<Input
																	type="time"
																	className="w-32 tabular-nums"
																	value={day.endTime}
																	onChange={(e) =>
																		update(i, { endTime: e.target.value })
																	}
																	aria-invalid={invalid}
																/>
															</div>
														) : (
															<span className="text-xs font-medium text-muted-foreground">
																Closed
															</span>
														)}
													</div>
													{invalid && (
														<p className="mt-2 text-xs text-destructive">
															Closing time must be after opening time.
														</p>
													)}
												</div>
											);
										})}
									</div>
								);
							}}
						/>
					</FieldGroup>
				</form>
			</CardContent>

			<CardFooter className="flex items-center justify-between gap-2 border-t bg-muted/40 px-6 py-4">
				<Button
					type="button"
					variant="ghost"
					className="text-muted-foreground"
					onClick={() => form.reset()}
				>
					<RotateCcw className="size-4" />
					Reset
				</Button>
				<Button type="submit" form="time-slots-form" disabled={save.isPending}>
					{save.isPending && <Loader2 className="size-4 animate-spin" />}
					{save.isPending ? "Saving..." : "Save time slots"}
				</Button>
			</CardFooter>
		</Card>
	);
}
