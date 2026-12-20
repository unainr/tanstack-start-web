import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
	AlertTriangle,
	ArrowLeft,
	Plus,
	RefreshCw,
	Store,
	type LucideIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type DashboardPageHeaderProps = {
	title: string;
	description?: string;
	icon?: LucideIcon;
	badge?: ReactNode;
	actions?: ReactNode;
	className?: string;
};

export function DashboardPageHeader({
	title,
	description,
	icon: Icon,
	badge,
	actions,
	className,
}: DashboardPageHeaderProps) {
	return (
		<div
			className={cn(
				"flex flex-wrap items-start justify-between gap-4 border-b pb-5 sm:items-end",
				className,
			)}
		>
			<div className="flex min-w-0 items-start gap-3.5">
				{Icon && (
					<div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/15">
						<Icon className="size-5" />
					</div>
				)}
				<div className="min-w-0 space-y-1">
					<div className="flex flex-wrap items-center gap-2.5">
						<h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
						{badge}
					</div>
					{description && (
						<p className="text-sm text-muted-foreground">{description}</p>
					)}
				</div>
			</div>
			{actions && (
				<div className="flex shrink-0 flex-wrap items-center gap-2">
					{actions}
				</div>
			)}
		</div>
	);
}

type StatCardProps = {
	label: string;
	value: string | number;
	hint?: string;
	icon: LucideIcon;
	tone?: "default" | "emerald" | "amber" | "primary";
};

const TONE_CLASS: Record<NonNullable<StatCardProps["tone"]>, string> = {
	default: "bg-muted text-muted-foreground",
	emerald:
		"bg-emerald-500/10 text-emerald-600 ring-1 ring-emerald-500/20 dark:text-emerald-400",
	amber:
		"bg-amber-500/10 text-amber-600 ring-1 ring-amber-500/20 dark:text-amber-400",
	primary: "bg-primary/10 text-primary ring-1 ring-primary/15",
};

export function StatCard({
	label,
	value,
	hint,
	icon: Icon,
	tone = "default",
}: StatCardProps) {
	return (
		<div className="rounded-2xl border bg-card p-5 shadow-2xs transition-colors hover:border-primary/25">
			<div className="flex items-start justify-between gap-3">
				<div className="space-y-1">
					<p className="text-xs font-medium text-muted-foreground">{label}</p>
					<p className="text-2xl font-semibold tracking-tight tabular-nums">
						{value}
					</p>
				</div>
				<div
					className={cn(
						"flex size-9 shrink-0 items-center justify-center rounded-xl",
						TONE_CLASS[tone],
					)}
				>
					<Icon className="size-4" />
				</div>
			</div>
			{hint && (
				<p className="mt-2.5 text-xs text-muted-foreground">{hint}</p>
			)}
		</div>
	);
}

export function SalonRequiredState({ section }: { section: string }) {
	return (
		<div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed bg-muted/20 px-6 py-20 text-center">
			<div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15">
				<Store className="size-6" />
			</div>
			<div className="space-y-1">
				<h2 className="text-lg font-semibold">Select a salon first</h2>
				<p className="max-w-sm text-sm text-muted-foreground">
					Pick a salon from the sidebar switcher or your salons list to manage{" "}
					{section}.
				</p>
			</div>
			<div className="flex flex-wrap items-center justify-center gap-2">
				<Button asChild variant="outline">
					<Link to="/salons">
						<ArrowLeft className="size-4" />
						View all salons
					</Link>
				</Button>
				<Button asChild>
					<Link to="/salons/new">
						<Plus className="size-4" />
						New salon
					</Link>
				</Button>
			</div>
		</div>
	);
}

export function DashboardErrorState({
	title,
	description = "Something went wrong while loading this page. Please try again.",
	onRetry,
	retrying = false,
}: {
	title: string;
	description?: string;
	onRetry?: () => void;
	retrying?: boolean;
}) {
	return (
		<div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed px-6 py-16 text-center">
			<div className="flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
				<AlertTriangle className="size-6" />
			</div>
			<div className="space-y-1">
				<h2 className="text-lg font-semibold">{title}</h2>
				<p className="max-w-sm text-sm text-muted-foreground">{description}</p>
			</div>
			{onRetry && (
				<Button variant="outline" onClick={onRetry} disabled={retrying}>
					<RefreshCw className={cn("size-4", retrying && "animate-spin")} />
					{retrying ? "Retrying..." : "Try again"}
				</Button>
			)}
		</div>
	);
}

export function DashboardEmptyState({
	icon: Icon,
	title,
	description,
	action,
}: {
	icon: LucideIcon;
	title: string;
	description: string;
	action?: ReactNode;
}) {
	return (
		<div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed bg-muted/20 px-6 py-16 text-center">
			<div className="flex size-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
				<Icon className="size-6" />
			</div>
			<div className="space-y-1">
				<h2 className="text-lg font-semibold">{title}</h2>
				<p className="max-w-sm text-sm text-muted-foreground">{description}</p>
			</div>
			{action}
		</div>
	);
}
