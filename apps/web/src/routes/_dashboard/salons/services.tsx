import { createFileRoute } from "@tanstack/react-router";
import { Plus, Scissors } from "lucide-react";

import {
	DashboardEmptyState,
	DashboardErrorState,
	DashboardPageHeader,
	SalonRequiredState,
} from "#/components/layouts/dashboard-primitives";
import { Badge } from "@/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useSalon } from "#/modules/salons/hooks/use-create-salons";
import { useServices } from "#/modules/services/hooks/use-services";
import { ServiceCard } from "#/modules/services/ui/components/service-card";
import { ServiceDialog } from "#/modules/services/ui/components/service-dialog";

export const Route = createFileRoute("/_dashboard/salons/services")({
	validateSearch: (search: Record<string, unknown>) => ({
		salonId: typeof search.salonId === "string" ? search.salonId : "",
	}),
	component: RouteComponent,
});

function RouteComponent() {
	const { salonId } = Route.useSearch();
	const { data: salon } = useSalon(salonId);
	const {
		data: services,
		isLoading,
		isError,
		refetch,
		isRefetching,
	} = useServices(salonId);

	const currency = salon?.currency ?? "PKR";

	if (!salonId) {
		return <SalonRequiredState section="services" />;
	}

	const addButton = (
		<ServiceDialog salonId={salonId} currency={currency}>
			<Button>
				<Plus className="size-4" /> Add service
			</Button>
		</ServiceDialog>
	);

	return (
		<div className="space-y-6">
			<DashboardPageHeader
				icon={Scissors}
				title="Services"
				description={
					salon
						? `Manage treatments, pricing, and durations for ${salon.name}.`
						: "Manage treatments, pricing, and durations."
				}
				badge={
					services ? (
						<Badge variant="secondary" className="tabular-nums">
							{services.length}
						</Badge>
					) : undefined
				}
				actions={addButton}
			/>

			{isLoading ? (
				<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true">
					{Array.from({ length: 6 }).map((_, i) => (
						<div key={i} className="space-y-4 rounded-2xl border bg-card p-5">
							<div className="space-y-2">
								<Skeleton className="h-5 w-1/2" />
								<Skeleton className="h-3.5 w-full" />
							</div>
							<div className="flex gap-2">
								<Skeleton className="h-6 w-20" />
								<Skeleton className="h-5 w-16 rounded-full" />
							</div>
							<div className="flex gap-2 border-t pt-3">
								<Skeleton className="h-8 w-16 rounded-md" />
								<Skeleton className="h-8 w-24 rounded-md" />
							</div>
						</div>
					))}
				</div>
			) : isError || !services ? (
				<DashboardErrorState
					title="Couldn't load services"
					onRetry={() => refetch()}
					retrying={isRefetching}
				/>
			) : services.length === 0 ? (
				<DashboardEmptyState
					icon={Scissors}
					title="No services yet"
					description="Add your first service so customers can see pricing and book appointments."
					action={addButton}
				/>
			) : (
				<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
					{services.map((service) => (
						<ServiceCard
							key={service.id}
							salonId={salonId}
							currency={currency}
							service={service}
						/>
					))}
				</div>
			)}
		</div>
	);
}
