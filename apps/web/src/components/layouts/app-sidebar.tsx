import { Show, UserButton } from "@clerk/tanstack-react-start";
import { Link, useNavigate } from "@tanstack/react-router";
import {
	Bot,
	CalendarCheck,
	Check,
	ChevronsUpDown,
	Clock,
	ExternalLink,
	Home,
	Info,
	LogIn,
	Plus,
	PlusCircle,
	Scissors,
	Settings,
	Store,
	Users,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarGroup,
	SidebarGroupContent,
	SidebarGroupLabel,
	SidebarHeader,
	SidebarMenu,
	SidebarMenuBadge,
	SidebarMenuButton,
	SidebarMenuItem,
	SidebarRail,
	SidebarSeparator,
	useSidebar,
} from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import Logo from "./logo";
import { useActiveSalon } from "./use-active-salon";

const SALON_SEARCH_ROUTES = [
	"/salons/appointments",
	"/salons/services",
	"/salons/staff",
	"/salons/slots",
	"/salons/receptionist",
] as const;

export function AppSidebar() {
	const navigate = useNavigate();
	const { state, isMobile, setOpenMobile } = useSidebar();
	const isCollapsed = state === "collapsed" && !isMobile;

	const { pathname, salons, isLoading, activeSalon, activeSalonId, selectSalonId } =
		useActiveSalon();

	const closeOnMobile = () => {
		if (isMobile) setOpenMobile(false);
	};

	const handleSwitchSalon = (id: string) => {
		selectSalonId(id);
		closeOnMobile();

		const matchingSearchRoute = SALON_SEARCH_ROUTES.find(
			(route) => pathname === route,
		);
		if (matchingSearchRoute) {
			navigate({ to: matchingSearchRoute, search: { salonId: id } });
			return;
		}
		if (
			pathname.startsWith("/salons/") &&
			pathname !== "/salons/" &&
			pathname !== "/salons/new"
		) {
			navigate({ to: "/salons/$salonsId", params: { salonsId: id } });
			return;
		}
		navigate({ to: "/salons/appointments", search: { salonId: id } });
	};

	const isSalonsList = pathname === "/salons" || pathname === "/salons/";
	const isCreateSalon = pathname === "/salons/new";
	const isAbout = pathname === "/about";
	const isSalonSettings =
		pathname.startsWith("/salons/") &&
		!isSalonsList &&
		!isCreateSalon &&
		!SALON_SEARCH_ROUTES.some((r) => pathname === r);

	const salonNavItems = [
		{
			label: "Appointments",
			icon: CalendarCheck,
			to: "/salons/appointments" as const,
			active: pathname === "/salons/appointments",
		},
		{
			label: "Services",
			icon: Scissors,
			to: "/salons/services" as const,
			active: pathname === "/salons/services",
		},
		{
			label: "Staff",
			icon: Users,
			to: "/salons/staff" as const,
			active: pathname === "/salons/staff",
		},
		{
			label: "Time slots",
			icon: Clock,
			to: "/salons/slots" as const,
			active: pathname === "/salons/slots",
		},
		{
			label: "AI Receptionist",
			icon: Bot,
			to: "/salons/receptionist" as const,
			active: pathname === "/salons/receptionist",
		},
	];

	return (
		<Sidebar variant="inset" collapsible="icon">
			<SidebarHeader className="gap-3 pb-2">
				{/* Brand row */}
				<div
					className={cn(
						"flex h-9 items-center px-1.5",
						isCollapsed ? "justify-center px-0" : "justify-between",
					)}
				>
					<Logo compact={isCollapsed} />
					{!isCollapsed && (
						<Badge
							variant="secondary"
							className="rounded-md px-1.5 py-0 text-[10px] font-medium uppercase tracking-wider text-muted-foreground"
						>
							App
						</Badge>
					)}
				</div>

				{/* Active salon switcher */}
				<SidebarMenu>
					<SidebarMenuItem>
						{isLoading ? (
							<div className="flex items-center gap-2 rounded-xl border border-sidebar-border bg-background/60 p-2 group-data-[collapsible=icon]:p-1">
								<Skeleton className="size-8 shrink-0 rounded-lg" />
								{!isCollapsed && (
									<div className="flex-1 space-y-1.5">
										<Skeleton className="h-3.5 w-24" />
										<Skeleton className="h-2.5 w-14" />
									</div>
								)}
							</div>
						) : (
							<DropdownMenu>
								<DropdownMenuTrigger asChild>
									<SidebarMenuButton
										size="lg"
										tooltip={activeSalon ? activeSalon.name : "Select a salon"}
										className="rounded-xl border border-sidebar-border bg-background/70 shadow-2xs transition-colors hover:bg-background data-[state=open]:bg-background"
									>
										{activeSalon?.logo ? (
											<img
												src={activeSalon.logo}
												alt={activeSalon.name}
												className="size-8 shrink-0 rounded-lg border object-cover"
											/>
										) : (
											<div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-xs font-semibold text-primary ring-1 ring-primary/20">
												{activeSalon ? (
													activeSalon.name[0]?.toUpperCase()
												) : (
													<Store className="size-4" />
												)}
											</div>
										)}
										<div className="grid flex-1 text-left leading-tight">
											<span className="truncate text-sm font-semibold">
												{activeSalon ? activeSalon.name : "No salon selected"}
											</span>
											<span className="flex items-center gap-1.5 truncate text-xs text-muted-foreground">
												{activeSalon ? (
													<>
														<span
															className={cn(
																"inline-block size-1.5 shrink-0 rounded-full",
																activeSalon.isPublished
																	? "bg-emerald-500"
																	: "bg-amber-500",
															)}
														/>
														{activeSalon.isPublished ? "Live" : "Draft"}
													</>
												) : (
													"Create your first salon"
												)}
											</span>
										</div>
										<ChevronsUpDown className="ml-auto size-4 shrink-0 text-muted-foreground" />
									</SidebarMenuButton>
								</DropdownMenuTrigger>
								<DropdownMenuContent
									side={isMobile ? "bottom" : "right"}
									align="start"
									sideOffset={8}
									className="w-64 rounded-xl"
								>
									<DropdownMenuLabel className="text-xs font-medium text-muted-foreground">
										Your salons ({salons.length})
									</DropdownMenuLabel>
									<DropdownMenuSeparator />
									{salons.length === 0 ? (
										<div className="px-2 py-3 text-center text-xs text-muted-foreground">
											No salons yet. Create one to start managing bookings.
										</div>
									) : (
										<div className="max-h-60 overflow-y-auto">
											{salons.map((salon) => {
												const selected = salon.id === activeSalonId;
												return (
													<DropdownMenuItem
														key={salon.id}
														onSelect={() => handleSwitchSalon(salon.id)}
														className="flex cursor-pointer items-center gap-2.5 rounded-lg p-2"
													>
														{salon.logo ? (
															<img
																src={salon.logo}
																alt={salon.name}
																className="size-7 shrink-0 rounded-md border object-cover"
															/>
														) : (
															<div className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary/10 text-xs font-semibold text-primary">
																{salon.name[0]?.toUpperCase()}
															</div>
														)}
														<div className="min-w-0 flex-1">
															<p className="truncate text-sm font-medium leading-tight">
																{salon.name}
															</p>
															<p className="truncate text-[11px] text-muted-foreground">
																/{salon.slug}
															</p>
														</div>
														{selected && (
															<Check className="size-4 shrink-0 text-primary" />
														)}
													</DropdownMenuItem>
												);
											})}
										</div>
									)}
									<DropdownMenuSeparator />
									<DropdownMenuItem asChild className="cursor-pointer rounded-lg">
										<Link to="/salons/new" onClick={closeOnMobile}>
											<Plus className="size-4" />
											<span>Create new salon</span>
										</Link>
									</DropdownMenuItem>
								</DropdownMenuContent>
							</DropdownMenu>
						)}
					</SidebarMenuItem>
				</SidebarMenu>
			</SidebarHeader>

			<SidebarSeparator className="mx-3" />

			<SidebarContent>
				{/* Workspace group */}
				<SidebarGroup>
					<SidebarGroupLabel>Workspace</SidebarGroupLabel>
					<SidebarGroupContent>
						<SidebarMenu>
							<SidebarMenuItem>
								<SidebarMenuButton
									asChild
									isActive={isSalonsList}
									tooltip="All salons"
								>
									<Link to="/salons" onClick={closeOnMobile}>
										<Store />
										<span>All salons</span>
									</Link>
								</SidebarMenuButton>
								{salons.length > 0 && (
									<SidebarMenuBadge>{salons.length}</SidebarMenuBadge>
								)}
							</SidebarMenuItem>

							<SidebarMenuItem>
								<SidebarMenuButton
									asChild
									isActive={isCreateSalon}
									tooltip="New salon"
								>
									<Link to="/salons/new" onClick={closeOnMobile}>
										<PlusCircle />
										<span>New salon</span>
									</Link>
								</SidebarMenuButton>
							</SidebarMenuItem>
						</SidebarMenu>
					</SidebarGroupContent>
				</SidebarGroup>

				{/* Manage salon group — all salon links live here */}
				<SidebarGroup>
					<SidebarGroupLabel className="flex items-center justify-between gap-2">
						<span className="truncate">
							{activeSalon ? activeSalon.name : "Manage salon"}
						</span>
					</SidebarGroupLabel>
					<SidebarGroupContent>
						<SidebarMenu>
							{salonNavItems.map((item) => {
								const Icon = item.icon;
								return (
									<SidebarMenuItem key={item.to}>
										<SidebarMenuButton
											asChild
											isActive={item.active}
											tooltip={item.label}
										>
											<Link
												to={item.to}
												search={{ salonId: activeSalonId }}
												onClick={closeOnMobile}
											>
												<Icon />
												<span>{item.label}</span>
											</Link>
										</SidebarMenuButton>
									</SidebarMenuItem>
								);
							})}

							<SidebarMenuItem>
								{activeSalonId ? (
									<SidebarMenuButton
										asChild
										isActive={isSalonSettings}
										tooltip="Salon settings"
									>
										<Link
											to="/salons/$salonsId"
											params={{ salonsId: activeSalonId }}
											onClick={closeOnMobile}
										>
											<Settings />
											<span>Salon settings</span>
										</Link>
									</SidebarMenuButton>
								) : (
									<SidebarMenuButton
										disabled
										tooltip="Create a salon first"
										className="opacity-50"
									>
										<Settings />
										<span>Salon settings</span>
									</SidebarMenuButton>
								)}
							</SidebarMenuItem>
						</SidebarMenu>
					</SidebarGroupContent>
				</SidebarGroup>

				{/* Public page & info */}
				<SidebarGroup className="mt-auto">
					<SidebarGroupLabel>Links</SidebarGroupLabel>
					<SidebarGroupContent>
						<SidebarMenu>
							{activeSalon && (
								<SidebarMenuItem>
									{activeSalon.isPublished ? (
										<SidebarMenuButton asChild tooltip="Open live booking page">
											<a
												href={`/${activeSalon.slug}`}
												target="_blank"
												rel="noreferrer"
												onClick={closeOnMobile}
											>
												<ExternalLink />
												<span>Booking page</span>
											</a>
										</SidebarMenuButton>
									) : (
										<SidebarMenuButton
											asChild
											tooltip="Publish to go live"
											className="text-muted-foreground"
										>
											<Link
												to="/salons/receptionist"
												search={{ salonId: activeSalon.id }}
												onClick={closeOnMobile}
											>
												<ExternalLink />
												<span>Booking page</span>
											</Link>
										</SidebarMenuButton>
									)}
									<SidebarMenuBadge>
										<span
											className={cn(
												"inline-flex items-center rounded-full px-1.5 py-0.5 text-[10px] font-medium",
												activeSalon.isPublished
													? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
													: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
											)}
										>
											{activeSalon.isPublished ? "Live" : "Draft"}
										</span>
									</SidebarMenuBadge>
								</SidebarMenuItem>
							)}

							<SidebarMenuItem>
								<SidebarMenuButton asChild tooltip="Home">
									<Link to="/" onClick={closeOnMobile}>
										<Home />
										<span>Home</span>
									</Link>
								</SidebarMenuButton>
							</SidebarMenuItem>

							<SidebarMenuItem>
								<SidebarMenuButton asChild isActive={isAbout} tooltip="About">
									<Link to="/about" onClick={closeOnMobile}>
										<Info />
										<span>About</span>
									</Link>
								</SidebarMenuButton>
							</SidebarMenuItem>
						</SidebarMenu>
					</SidebarGroupContent>
				</SidebarGroup>
			</SidebarContent>

			<SidebarSeparator className="mx-3" />

			<SidebarFooter className="p-2">
				<Show when="signed-in">
					<div
						className={cn(
							"flex items-center gap-2.5 rounded-xl border border-sidebar-border bg-background/60 p-2",
							isCollapsed && "justify-center border-transparent bg-transparent p-1",
						)}
					>
						<UserButton
							appearance={{
								elements: {
									avatarBox: "size-8 shrink-0",
								},
							}}
						/>
						{!isCollapsed && (
							<div className="min-w-0 flex-1 leading-tight">
								<p className="truncate text-sm font-medium">Account</p>
								<p className="truncate text-xs text-muted-foreground">
									Manage profile
								</p>
							</div>
						)}
					</div>
				</Show>

				<Show when="signed-out">
					{isCollapsed ? (
						<SidebarMenu>
							<SidebarMenuItem>
								<SidebarMenuButton asChild tooltip="Sign in">
									<Link to="/sign-in/$" onClick={closeOnMobile}>
										<LogIn />
										<span>Sign in</span>
									</Link>
								</SidebarMenuButton>
							</SidebarMenuItem>
						</SidebarMenu>
					) : (
						<div className="space-y-2 rounded-xl border border-sidebar-border bg-background/70 p-3">
							<p className="text-xs font-medium text-foreground">
								Save your salons
							</p>
							<p className="text-[11px] leading-relaxed text-muted-foreground">
								Sign in to manage bookings and publish your page.
							</p>
							<Button asChild size="sm" className="w-full">
								<Link to="/sign-in/$" onClick={closeOnMobile}>
									<LogIn className="size-4" />
									Sign in
								</Link>
							</Button>
						</div>
					)}
				</Show>
			</SidebarFooter>

			<SidebarRail />
		</Sidebar>
	);
}
