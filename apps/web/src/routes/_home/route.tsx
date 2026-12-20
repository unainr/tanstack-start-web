import { MainHeader } from "#/components/layouts/main-header";
import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/_home")({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<>
			<MainHeader />
			<Outlet />
		</>
	);
}
