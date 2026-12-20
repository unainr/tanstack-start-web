import { createFileRoute } from "@tanstack/react-router";
import { Plus, Users } from "lucide-react";

import {
	DashboardEmptyState,
	DashboardErrorState,
	DashboardPageHeader,
	SalonRequiredState,
} from "#/components/layouts/dashboard-primitives";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useSalon } from "#/modules/salons/hooks/use-create-salons";
import { useStaff } from "#/modules/staff/hooks/use-staff";
import { StaffCard } from "#/modules/staff/ui/components/staff-card";
import { StaffDialog } from "#/modules/staff/ui/components/staff-dialog";

export const Route = createFileRoute("/_dashboard/salons/staff")({
	validateSearch: (search: Record<string, unknown>) => ({
		salonId: typeof search.salonId === "string" ? search.salonId : "",
	}),
	component: RouteComponent,
});

function RouteComponent() {
	const { salonId } = Route.useSearch();
	const { data: salon } = useSalon(salonId);
	const {
		data: staff,
		isLoading,
		isError,
		refetch,
		isRefetching,
	} = useStaff(salonId);

	if (!salonId) {
		return <SalonRequiredState section="staff" />;
	}

	const addButton = (
		<StaffDialog salonId={salonId}>
			<Button>
				<Plus className="size-4" /> Add staff
			</Button>
		</StaffDialog>
	);

	return (
		<div className="space-y-6">
			<DashboardPageHeader
				icon={Users}
				title="Staff"
				description={
					salon
						? `Manage the team and specialties for ${salon.name}.`
						: "Manage your team members and specialties."
				}
				badge={
					staff ? (
						<Badge variant="secondary" className="tabular-nums">
							{staff.length}
						</Badge>
					) : undefined
				}
				actions={addButton}
			/>

			{isLoading ? (
				<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true">
					{Array.from({ length: 6 }).map((_, i) => (
						<div key={i} className="space-y-4 rounded-2xl border bg-card p-5">
							<div className="flex items-center gap-4">
								<Skeleton className="size-14 shrink-0 rounded-full" />
								<div className="flex-1 space-y-2">
									<Skeleton className="h-4 w-2/3" />
									<Skeleton className="h-3.5 w-1/2" />
								</div>
							</div>
							<Skeleton className="h-5 w-16 rounded-full" />
							<div className="flex gap-2 border-t pt-3">
								<Skeleton className="h-8 w-16 rounded-md" />
								<Skeleton className="h-8 w-24 rounded-md" />
							</div>
						</div>
					))}
				</div>
			) : isError || !staff ? (
				<DashboardErrorState
					title="Couldn't load staff"
					onRetry={() => refetch()}
					retrying={isRefetching}
				/>
			) : staff.length === 0 ? (
				<DashboardEmptyState
					icon={Users}
					title="No staff yet"
					description="Add your first team member so customers can choose who to book with."
					action={addButton}
				/>
			) : (
				<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
					{staff.map((member) => (
						<StaffCard key={member.id} salonId={salonId} member={member} />
					))}
				</div>
			)}
		</div>
	);
}
