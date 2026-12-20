import { Fragment } from "react";
import { Show, UserButton } from "@clerk/tanstack-react-start";
import { Link } from "@tanstack/react-router";
import { ExternalLink, LogIn } from "lucide-react";

import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbPage,
	BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { ModeToggle } from "../theme/mode-toggle";
import { useActiveSalon } from "./use-active-salon";

const SECTION_LABELS: Record<string, string> = {
	"/salons/appointments": "Appointments",
	"/salons/services": "Services",
	"/salons/staff": "Staff",
	"/salons/slots": "Time slots",
	"/salons/receptionist": "AI Receptionist",
};

export function DashboardHeader() {
	const { pathname, activeSalon } = useActiveSalon();

	const isSalonsList = pathname === "/salons" || pathname === "/salons/";
	const isCreateSalon = pathname === "/salons/new";
	const isAbout = pathname === "/about";
	const sectionLabel = SECTION_LABELS[pathname];
	const isSalonSettings =
		pathname.startsWith("/salons/") &&
		!isSalonsList &&
		!isCreateSalon &&
		!sectionLabel;

	const crumbs: { label: string; to?: "/salons" | "/"; active?: boolean }[] = [];

	if (isCreateSalon) {
		crumbs.push({ label: "Salons", to: "/salons" });
		crumbs.push({ label: "New salon", active: true });
	} else if (isSalonsList) {
		crumbs.push({ label: "Workspace" });
		crumbs.push({ label: "All salons", active: true });
	} else if (isAbout) {
		crumbs.push({ label: "Workspace", to: "/salons" });
		crumbs.push({ label: "About", active: true });
	} else if (sectionLabel) {
		crumbs.push({ label: "Salons", to: "/salons" });
		if (activeSalon) {
			crumbs.push({ label: activeSalon.name });
		}
		crumbs.push({ label: sectionLabel, active: true });
	} else if (isSalonSettings) {
		crumbs.push({ label: "Salons", to: "/salons" });
		if (activeSalon) {
			crumbs.push({ label: activeSalon.name });
		}
		crumbs.push({ label: "Settings", active: true });
	} else {
		crumbs.push({ label: "Dashboard", active: true });
	}

	return (
		<header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b bg-background/80 px-4 backdrop-blur-md sm:px-6">
			<div className="flex min-w-0 items-center gap-2.5">
				<SidebarTrigger className="-ml-1" />
				<Separator orientation="vertical" className="mr-1 h-4" />

				<Breadcrumb className="min-w-0">
					<BreadcrumbList className="flex-nowrap">
						{crumbs.map((crumb, idx) => (
							<Fragment key={`${crumb.label}-${idx}`}>
								{idx > 0 && (
									<BreadcrumbSeparator className="hidden sm:block" />
								)}
								<BreadcrumbItem
									className={
										idx < crumbs.length - 1 ? "hidden sm:inline-flex" : "min-w-0"
									}
								>
									{crumb.active ? (
										<BreadcrumbPage className="truncate font-medium">
											{crumb.label}
										</BreadcrumbPage>
									) : crumb.to ? (
										<BreadcrumbLink asChild>
											<Link to={crumb.to}>{crumb.label}</Link>
										</BreadcrumbLink>
									) : (
										<span className="truncate text-muted-foreground">
											{crumb.label}
										</span>
									)}
								</BreadcrumbItem>
							</Fragment>
						))}
					</BreadcrumbList>
				</Breadcrumb>
			</div>

			<div className="flex shrink-0 items-center gap-2">
				{activeSalon?.isPublished && (
					<Button
						asChild
						variant="outline"
						size="sm"
						className="hidden h-8 rounded-full px-3 text-xs sm:inline-flex"
					>
						<a
							href={`/${activeSalon.slug}`}
							target="_blank"
							rel="noreferrer"
						>
							<span className="size-1.5 rounded-full bg-emerald-500" />
							View live page
							<ExternalLink className="size-3 text-muted-foreground" />
						</a>
					</Button>
				)}

				<ModeToggle />

				<div className="flex items-center md:hidden">
					<Show when="signed-in">
						<UserButton
							appearance={{
								elements: {
									avatarBox: "size-8",
								},
							}}
						/>
					</Show>
					<Show when="signed-out">
						<Button asChild size="sm" className="h-8 rounded-full px-3 text-xs">
							<Link to="/sign-in/$">
								<LogIn className="size-3.5" />
								Sign in
							</Link>
						</Button>
					</Show>
				</div>
			</div>
		</header>
	);
}
