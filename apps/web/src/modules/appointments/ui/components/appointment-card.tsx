import { CalendarClock, Phone, Scissors, User } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatPrice } from "#/lib/format";
import { cn, formatDateTime } from "#/lib/utils";
import { CancelAppointmentButton } from "./cancel-appointment-button";
import { RescheduleDialog } from "./reschedule-dialog";

type AppointmentCardProps = {
	timezone: string;
	currency: string;
	salonName: string          // NEW
	appointment: {
		id: string;
		startAt: string;
		status: "confirmed" | "cancelled";
		customerName: string;
		customerPhone: string;
		serviceName: string;
		priceMinor: number;
		staffName: string;
	};
	canCancel: boolean;
};

export function AppointmentCard({
	appointment: a,
	timezone,
	currency,
	salonName,
	canCancel,
}: AppointmentCardProps) {
	const isCancelled = a.status === "cancelled";

	return (
		<Card
			className={cn(
				"py-0 transition-colors hover:border-primary/25",
				isCancelled && "opacity-75",
			)}
		>
			<CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
				<div className="flex items-start gap-3.5">
					<div
						className={cn(
							"flex size-11 shrink-0 items-center justify-center rounded-xl",
							isCancelled
								? "bg-muted text-muted-foreground"
								: "bg-primary/10 text-primary ring-1 ring-primary/15",
						)}
					>
						<CalendarClock className="size-5" />
					</div>
					<div className="min-w-0 space-y-1">
						<p className="font-semibold tracking-tight">
							{formatDateTime(a.startAt, timezone)}
						</p>
						<p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm">
							<span className="inline-flex items-center gap-1.5 font-medium">
								<Scissors className="size-3.5 text-muted-foreground" />
								{a.serviceName}
							</span>
							<span className="text-muted-foreground">·</span>
							<span className="font-semibold tabular-nums">
								{formatPrice(a.priceMinor, currency)}
							</span>
						</p>
						<p className="flex items-center gap-1.5 text-xs text-muted-foreground">
							<User className="size-3.5" /> with {a.staffName}
						</p>
					</div>
				</div>

				<div className="flex flex-wrap items-center justify-between gap-4 border-t pt-3 sm:justify-end sm:border-t-0 sm:pt-0">
					<div className="space-y-0.5 text-sm sm:text-right">
						<p className="font-medium">{a.customerName}</p>
						<a
							href={`tel:${a.customerPhone}`}
							className="inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
						>
							<Phone className="size-3.5" /> {a.customerPhone}
						</a>
					</div>

					<div className="flex items-center gap-2">
						{isCancelled ? (
							<Badge variant="secondary">Cancelled</Badge>
						) : (
							<Badge
								variant="outline"
								className="gap-1.5 border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
							>
								<span className="size-1.5 rounded-full bg-emerald-500" />
								Confirmed
							</Badge>
						)}
						{canCancel && (
							<>
							<RescheduleDialog appointment={a} salonName={salonName} timezone={timezone} />
							<CancelAppointmentButton
								id={a.id}
								customerName={a.customerName}
								/>
								</>
						)}
					</div>
				</div>
			</CardContent>
		</Card>
	);
}
