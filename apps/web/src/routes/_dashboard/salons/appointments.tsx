import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CalendarCheck, CalendarX2, Clock, History } from "lucide-react";

import {
	DashboardEmptyState,
	DashboardErrorState,
	DashboardPageHeader,
	SalonRequiredState,
} from "#/components/layouts/dashboard-primitives";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
	useAppointments,
	type AppointmentRange,
} from "#/modules/appointments/hooks/use-appointments";
import { AppointmentCard } from "#/modules/appointments/ui/components/appointment-card";
import { useSalon } from "#/modules/salons/hooks/use-create-salons";

export const Route = createFileRoute("/_dashboard/salons/appointments")({
	validateSearch: (search: Record<string, unknown>) => ({
		salonId: typeof search.salonId === "string" ? search.salonId : "",
	}),
	component: AppointmentsPage,
});

const EMPTY_CONFIG: Record<
	AppointmentRange,
	{ title: string; description: string; icon: typeof CalendarCheck }
> = {
	upcoming: {
		title: "No upcoming appointments",
		description:
			"New bookings made through your AI receptionist will appear here.",
		icon: CalendarCheck,
	},
	past: {
		title: "No past appointments",
		description: "Completed appointments will be archived in this view.",
		icon: History,
	},
	cancelled: {
		title: "No cancelled appointments",
		description: "Any cancelled bookings will show up here for reference.",
		icon: CalendarX2,
	},
};

function AppointmentsPage() {
	const { salonId } = Route.useSearch();
	const [range, setRange] = useState<AppointmentRange>("upcoming");
	const { data: salon } = useSalon(salonId);
	const {
		data: appointments,
		isLoading,
		isError,
		refetch,
		isRefetching,
	} = useAppointments(salonId, range);

	if (!salonId) {
		return <SalonRequiredState section="appointments" />;
	}

	const empty = EMPTY_CONFIG[range];

	return (
		<div className="space-y-6">
			<DashboardPageHeader
				icon={CalendarCheck}
				title="Appointments"
				description={
					salon
						? `View and manage bookings for ${salon.name}.`
						: "View and manage your salon bookings."
				}
				badge={
					appointments ? (
						<Badge variant="secondary" className="tabular-nums">
							{appointments.length}
						</Badge>
					) : undefined
				}
				actions={
					<Tabs
						value={range}
						onValueChange={(v) => setRange(v as AppointmentRange)}
					>
						<TabsList>
							<TabsTrigger value="upcoming" className="gap-1.5">
								<Clock className="size-3.5" />
								Upcoming
							</TabsTrigger>
							<TabsTrigger value="past" className="gap-1.5">
								<History className="size-3.5" />
								Past
							</TabsTrigger>
							<TabsTrigger value="cancelled" className="gap-1.5">
								<CalendarX2 className="size-3.5" />
								Cancelled
							</TabsTrigger>
						</TabsList>
					</Tabs>
				}
			/>

			{isLoading ? (
				<div className="space-y-3" aria-busy="true">
					{Array.from({ length: 4 }).map((_, i) => (
						<div
							key={i}
							className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-card p-5"
						>
							<div className="space-y-2">
								<Skeleton className="h-4 w-44" />
								<Skeleton className="h-3.5 w-36" />
								<Skeleton className="h-3.5 w-28" />
							</div>
							<div className="space-y-2">
								<Skeleton className="h-4 w-28" />
								<Skeleton className="h-3.5 w-32" />
							</div>
							<Skeleton className="h-8 w-20 rounded-md" />
						</div>
					))}
				</div>
			) : isError || !appointments ? (
				<DashboardErrorState
					title="Couldn't load appointments"
					onRetry={() => refetch()}
					retrying={isRefetching}
				/>
			) : appointments.length === 0 ? (
				<DashboardEmptyState
					icon={empty.icon}
					title={empty.title}
					description={empty.description}
				/>
			) : (
				<div className="space-y-3">
					{appointments.map((a) => (
						<AppointmentCard
							key={a.id}
							appointment={a}
							timezone={salon?.timezone ?? "Asia/Karachi"}
							currency={salon?.currency ?? "PKR"}
							salonName={salon?.name ?? ""}
							canCancel={range === "upcoming"}
						/>
					))}
				</div>
			)}
		</div>
	);
}
