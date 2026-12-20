import { createFileRoute } from "@tanstack/react-router";
import { ExternalLink, Globe, Settings } from "lucide-react";

import {
	DashboardErrorState,
	DashboardPageHeader,
} from "#/components/layouts/dashboard-primitives";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useSalon } from "#/modules/salons/hooks/use-create-salons";
import { DeleteSalonButton } from "#/modules/salons/ui/components/delete-salons";
import { SalonForm } from "#/modules/salons/ui/components/salons-form";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_dashboard/salons/$salonsId")({
	component: RouteComponent,
});

function RouteComponent() {
	const { salonsId } = Route.useParams();
	const { data: salon, isLoading, isError, refetch, isRefetching } = useSalon(salonsId);

	if (isLoading) {
		return (
			<div className="space-y-6" aria-busy="true">
				<div className="space-y-2 border-b pb-5">
					<Skeleton className="h-7 w-48" />
					<Skeleton className="h-4 w-72" />
				</div>
				<div className="grid gap-6 xl:grid-cols-12">
					<Skeleton className="h-130 rounded-2xl xl:col-span-8" />
					<Skeleton className="h-56 rounded-2xl xl:col-span-4" />
				</div>
			</div>
		);
	}

	if (isError || !salon) {
		return (
			<div className="space-y-6">
				<DashboardPageHeader
					icon={Settings}
					title="Salon settings"
					description="Update your salon profile, contact info, and regional settings."
				/>
				<DashboardErrorState
					title="Salon not found"
					description="This salon may have been deleted or you don't have access to it."
					onRetry={() => refetch()}
					retrying={isRefetching}
				/>
			</div>
		);
	}

	return (
		<div className="space-y-6">
			<DashboardPageHeader
				icon={Settings}
				title={salon.name}
				description="Update your salon profile, contact details, timezone, and currency."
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
								View booking page
							</a>
						</Button>
					) : undefined
				}
			/>

			<div className="grid items-start gap-6 xl:grid-cols-12">
				<div className="xl:col-span-8">
					<SalonForm
						key={salon.id}
						salonId={salon.id}
						title="Salon details"
						description="Changes appear on your booking page after saving."
						submitLabel="Save changes"
						defaultValues={{
							name: salon.name,
							logo: salon.logo,
							description: salon.description ?? "",
							address: salon.address ?? "",
							phone: salon.phone ?? "",
							email: salon.email ?? "",
							timezone: salon.timezone,
							currency: salon.currency,
						}}
					/>
				</div>

				<aside className="space-y-4 xl:col-span-4 xl:sticky xl:top-20">
					<Card className="gap-3">
						<CardHeader className="pb-1">
							<CardTitle className="flex items-center gap-2 text-base">
								<Globe className="size-4 text-muted-foreground" />
								Public URL
							</CardTitle>
							<CardDescription>
								{salon.isPublished
									? "Your booking page is live at this path."
									: "Publish your salon from AI Receptionist to go live."}
							</CardDescription>
						</CardHeader>
						<CardContent>
							<div className="rounded-lg border bg-muted/40 px-3 py-2 font-mono text-xs text-foreground">
								/{salon.slug}
							</div>
						</CardContent>
					</Card>

					<Card className="gap-3 border-destructive/25">
						<CardHeader className="pb-1">
							<CardTitle className="text-base text-destructive">
								Danger zone
							</CardTitle>
							<CardDescription>
								Permanently removes this salon, its staff, services, hours, and
								appointments.
							</CardDescription>
						</CardHeader>
						<CardContent>
							<DeleteSalonButton id={salon.id} name={salon.name} />
						</CardContent>
					</Card>
				</aside>
			</div>
		</div>
	);
}
