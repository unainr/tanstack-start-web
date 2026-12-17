import { SalonForm } from "#/modules/salons/ui/components/salons-form";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_home/")({ component: App });

function App() {
	return (
		<main className="flex min-h-screen flex-col items-center gap-8   lg:flex-row lg:items-start lg:justify-center">
			<SalonForm />
		</main>
	);
}
