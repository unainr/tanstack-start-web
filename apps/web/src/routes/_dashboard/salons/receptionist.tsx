import { createFileRoute } from "@tanstack/react-router";
import { Bot, ExternalLink } from "lucide-react";

import {
	DashboardErrorState,
	DashboardPageHeader,
	SalonRequiredState,
} from "#/components/layouts/dashboard-primitives";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useSalon } from "#/modules/salons/hooks/use-create-salons";
import { AgentModeCard } from "#/modules/salons/ui/components/agent-mode-card";
import { PublishCard } from "#/modules/salons/ui/components/publish-card";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_dashboard/salons/receptionist")({
	validateSearch: (
		search: Record<string, unknown>,
	): { salonId: string; upgraded?: boolean } => ({
		salonId: typeof search.salonId === "string" ? search.salonId : "",
		upgraded:
			search.upgraded === 1 ||
			search.upgraded === "1" ||
			search.upgraded === true
				? true
				: undefined,
	}),
	component: RouteComponent,
});

function RouteComponent() {
	const { salonId, upgraded } = Route.useSearch();
	const {
		data: salon,
		isLoading,
		isError,
		refetch,
		isRefetching,
	} = useSalon(salonId);

	if (!salonId) {
		return <SalonRequiredState section="the AI receptionist" />;
	}

	if (isLoading) {
		return (
			<div className="space-y-6" aria-busy="true">
				<div className="space-y-2 border-b pb-5">
					<Skeleton className="h-7 w-48" />
					<Skeleton className="h-4 w-72" />
				</div>
				<div className="grid gap-6 lg:grid-cols-12">
					<Skeleton className="h-96 rounded-2xl lg:col-span-7" />
					<Skeleton className="h-72 rounded-2xl lg:col-span-5" />
				</div>
			</div>
		);
	}

	if (isError || !salon) {
		return (
			<div className="space-y-6">
				<DashboardPageHeader
					icon={Bot}
					title="AI Receptionist"
					description="Configure your AI booking mode and publish your page."
				/>
				<DashboardErrorState
					title="Could not load salon"
					onRetry={() => refetch()}
					retrying={isRefetching}
				/>
			</div>
		);
	}

	return (
		<div className="space-y-6">
			<DashboardPageHeader
				icon={Bot}
				title="AI Receptionist"
				description={`Configure chat or voice booking and publish ${salon.name}.`}
				badge={
					<Badge variant="outline" className="gap-1.5">
						<span
							className={cn(
								"size-1.5 rounded-full",
								salon.isPublished ? "bg-emerald-500" : "bg-amber-500",
							)}
						/>
						{salon.isPublished ? "Live" : "Draft"}
					</Badge>
				}
				actions={
					salon.isPublished ? (
						<Button asChild variant="outline" size="sm">
							<a href={`/${salon.slug}`} target="_blank" rel="noreferrer">
								<ExternalLink className="size-4" />
								Open live page
							</a>
						</Button>
					) : undefined
				}
			/>

			<div className="grid items-start gap-6 lg:grid-cols-12">
				<div className="lg:col-span-7">
					<AgentModeCard
						salonId={salon.id}
						agentMode={salon.agentMode}
						confirming={upgraded}
					/>
				</div>
				<div className="lg:col-span-5">
					<PublishCard salon={salon} />
				</div>
			</div>
		</div>
	);
}
