import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
	Bot,
	CheckCircle2,
	FileEdit,
	Plus,
	Search,
	Store,
} from "lucide-react";

import {
	DashboardEmptyState,
	DashboardErrorState,
	DashboardPageHeader,
	StatCard,
} from "#/components/layouts/dashboard-primitives";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Skeleton } from "#/components/ui/skeleton";
import { useSalons } from "#/modules/salons/hooks/use-create-salons";
import { SalonCard } from "#/modules/salons/ui/components/salon-card";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_dashboard/salons/")({
	component: RouteComponent,
});

type StatusFilter = "all" | "published" | "draft";

function NewSalonButton() {
	return (
		<Button asChild>
			<Link to="/salons/new">
				<Plus className="size-4" /> New salon
			</Link>
		</Button>
	);
}

function SalonCardSkeleton() {
	return (
		<div className="space-y-4 rounded-2xl border bg-card p-5 shadow-2xs">
			<div className="flex items-center gap-4">
				<Skeleton className="size-14 shrink-0 rounded-xl" />
				<div className="flex-1 space-y-2">
					<Skeleton className="h-4 w-2/3" />
					<Skeleton className="h-3 w-1/2" />
					<Skeleton className="h-3 w-1/3" />
				</div>
			</div>
			<div className="flex gap-2">
				<Skeleton className="h-5 w-20 rounded-full" />
				<Skeleton className="h-5 w-18 rounded-full" />
			</div>
			<div className="flex items-center justify-between border-t pt-3">
				<Skeleton className="h-8 w-24 rounded-md" />
				<Skeleton className="h-8 w-16 rounded-md" />
			</div>
		</div>
	);
}

function LoadingState() {
	return (
		<div className="space-y-6" aria-busy="true" aria-label="Loading your salons">
			<div className="flex flex-wrap items-end justify-between gap-4 border-b pb-5">
				<div className="space-y-2">
					<Skeleton className="h-7 w-40" />
					<Skeleton className="h-4 w-64" />
				</div>
				<Skeleton className="h-9 w-32 rounded-md" />
			</div>

			<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
				{Array.from({ length: 4 }).map((_, i) => (
					<div key={i} className="space-y-3 rounded-2xl border bg-card p-5">
						<div className="flex items-center justify-between">
							<Skeleton className="h-3.5 w-24" />
							<Skeleton className="size-9 rounded-xl" />
						</div>
						<Skeleton className="h-7 w-12" />
					</div>
				))}
			</div>

			<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
				{Array.from({ length: 6 }).map((_, i) => (
					<SalonCardSkeleton key={i} />
				))}
			</div>
		</div>
	);
}

function RouteComponent() {
	const { data: salons, isLoading, isError, refetch, isRefetching } = useSalons();
	const [query, setQuery] = useState("");
	const [status, setStatus] = useState<StatusFilter>("all");

	const stats = useMemo(() => {
		const list = salons ?? [];
		const published = list.filter((s) => s.isPublished).length;
		const draft = list.length - published;
		const aiActive = list.filter((s) => s.agentMode !== "disabled").length;
		return { total: list.length, published, draft, aiActive };
	}, [salons]);

	const filtered = useMemo(() => {
		const list = salons ?? [];
		const q = query.trim().toLowerCase();
		return list.filter((s) => {
			if (status === "published" && !s.isPublished) return false;
			if (status === "draft" && s.isPublished) return false;
			if (!q) return true;
			return (
				s.name.toLowerCase().includes(q) ||
				s.slug.toLowerCase().includes(q) ||
				(s.address ?? "").toLowerCase().includes(q)
			);
		});
	}, [salons, query, status]);

	if (isLoading) return <LoadingState />;

	if (isError || !salons) {
		return (
			<div className="space-y-6">
				<DashboardPageHeader
					icon={Store}
					title="All salons"
					description="Manage your salons and open any location in the sidebar."
					actions={<NewSalonButton />}
				/>
				<DashboardErrorState
					title="Couldn't load your salons"
					description="Something went wrong while fetching your salons. Check your connection and try again."
					onRetry={() => refetch()}
					retrying={isRefetching}
				/>
			</div>
		);
	}

	return (
		<div className="space-y-6">
			<DashboardPageHeader
				icon={Store}
				title="All salons"
				description="Select a salon to manage appointments, services, staff, hours, and AI receptionist from the sidebar."
				actions={<NewSalonButton />}
			/>

			{salons.length > 0 && (
				<>
					{/* KPI overview */}
					<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
						<StatCard
							label="Total salons"
							value={stats.total}
							hint="In your workspace"
							icon={Store}
							tone="primary"
						/>
						<StatCard
							label="Published"
							value={stats.published}
							hint="Accepting online views"
							icon={CheckCircle2}
							tone="emerald"
						/>
						<StatCard
							label="Drafts"
							value={stats.draft}
							hint="Not visible to customers"
							icon={FileEdit}
							tone="amber"
						/>
						<StatCard
							label="AI enabled"
							value={stats.aiActive}
							hint="Chat or voice receptionist on"
							icon={Bot}
							tone="default"
						/>
					</div>

					{/* Search & status filter bar */}
					<div className="flex flex-wrap items-center justify-between gap-3">
						<div className="relative w-full sm:max-w-xs">
							<Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
							<Input
								value={query}
								onChange={(e) => setQuery(e.target.value)}
								placeholder="Search salons by name or city..."
								className="pl-9"
							/>
						</div>

						<div className="flex items-center gap-1 rounded-xl border bg-muted/40 p-1">
							{(
								[
									{ id: "all", label: `All (${stats.total})` },
									{ id: "published", label: `Live (${stats.published})` },
									{ id: "draft", label: `Draft (${stats.draft})` },
								] as const
							).map((tab) => (
								<button
									key={tab.id}
									type="button"
									onClick={() => setStatus(tab.id)}
									className={cn(
										"rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
										status === tab.id
											? "bg-background text-foreground shadow-2xs"
											: "text-muted-foreground hover:text-foreground",
									)}
								>
									{tab.label}
								</button>
							))}
						</div>
					</div>
				</>
			)}

			{salons.length === 0 ? (
				<DashboardEmptyState
					icon={Store}
					title="No salons yet"
					description="Create your first salon to unlock your dashboard, booking page, and AI receptionist."
					action={<NewSalonButton />}
				/>
			) : filtered.length === 0 ? (
				<DashboardEmptyState
					icon={Search}
					title="No matching salons"
					description="Try clearing your search or switching the status filter."
					action={
						<Button
							variant="outline"
							onClick={() => {
								setQuery("");
								setStatus("all");
							}}
						>
							Clear filters
						</Button>
					}
				/>
			) : (
				<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
					{filtered.map((salon) => (
						<SalonCard key={salon.id} salon={salon} />
					))}
				</div>
			)}
		</div>
	);
}
