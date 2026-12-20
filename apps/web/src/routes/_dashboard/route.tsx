import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

import { AppSidebar } from "#/components/layouts/app-sidebar";
import { DashboardHeader } from "#/components/layouts/dashboard-header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { getAuthState } from "#/lib/auth";


export const Route = createFileRoute("/_dashboard")({
	beforeLoad: async ({ location }) => {
		const { userId } = await getAuthState();

		if (!userId) {
			throw redirect({
				href: `/sign-in?redirect_url=${encodeURIComponent(location.href)}`,
			});
		}
	},
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<SidebarProvider>
			<AppSidebar />
			<SidebarInset className="min-w-0 overflow-x-clip">
				<DashboardHeader />
				<div className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
					<Outlet />
				</div>
			</SidebarInset>
		</SidebarProvider>
	);
}