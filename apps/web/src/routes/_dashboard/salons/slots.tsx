import { createFileRoute } from "@tanstack/react-router";
import { Clock } from "lucide-react";

import {
	DashboardErrorState,
	DashboardPageHeader,
	SalonRequiredState,
} from "#/components/layouts/dashboard-primitives";
import { Skeleton } from "@/components/ui/skeleton";
import { useSalon } from "#/modules/salons/hooks/use-create-salons";
import { useTimeSlots } from "#/modules/time-slots/hooks/use-time-slots";
import { toFormValues } from "#/modules/time-slots/schema/time-slots-form-schema";
import { TimeSlotsForm } from "#/modules/time-slots/ui/components/time-slots-form";

export const Route = createFileRoute("/_dashboard/salons/slots")({
	validateSearch: (search: Record<string, unknown>) => ({
		salonId: typeof search.salonId === "string" ? search.salonId : "",
	}),
	component: RouteComponent,
});

function RouteComponent() {
	const { salonId } = Route.useSearch();
	const { data: salon } = useSalon(salonId);
	const {
		data: rows,
		isLoading,
		isError,
		refetch,
		isRefetching,
	} = useTimeSlots(salonId);

	if (!salonId) {
		return <SalonRequiredState section="time slots" />;
	}

	return (
		<div className="space-y-6">
			<DashboardPageHeader
				icon={Clock}
				title="Time slots"
				description={
					salon
						? `Set opening hours and booking intervals for ${salon.name}.`
						: "Set opening hours and booking intervals."
				}
			/>

			{isLoading ? (
				<div className="max-w-3xl space-y-3 rounded-2xl border bg-card p-6" aria-busy="true">
					<Skeleton className="h-5 w-48" />
					<Skeleton className="h-4 w-80" />
					<div className="space-y-2 pt-4">
						{Array.from({ length: 7 }).map((_, i) => (
							<Skeleton key={i} className="h-14 w-full rounded-xl" />
						))}
					</div>
				</div>
			) : isError || !rows ? (
				<DashboardErrorState
					title="Couldn't load time slots"
					onRetry={() => refetch()}
					retrying={isRefetching}
				/>
			) : (
				<TimeSlotsForm
					key={JSON.stringify(rows)} // remount with fresh defaults after a save
					salonId={salonId}
					defaultValues={toFormValues(rows)}
				/>
			)}
		</div>
	);
}
