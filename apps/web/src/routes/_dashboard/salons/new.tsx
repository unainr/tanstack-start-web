import { createFileRoute, Link } from "@tanstack/react-router";
import {
	ArrowRight,
	Bot,
	Clock,
	PlusCircle,
	Scissors,
	Store,
} from "lucide-react";

import { DashboardPageHeader } from "#/components/layouts/dashboard-primitives";
import { Button } from "#/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import { SalonForm } from "#/modules/salons/ui/components/salons-form";

export const Route = createFileRoute("/_dashboard/salons/new")({
	component: NewSalonPage,
});

const SETUP_STEPS = [
	{
		step: "1",
		icon: Store,
		title: "Add salon details",
		description: "Name, logo, address, timezone, and currency.",
	},
	{
		step: "2",
		icon: Scissors,
		title: "Services & team",
		description: "List your treatments, pricing, and staff members.",
	},
	{
		step: "3",
		icon: Clock,
		title: "Opening hours",
		description: "Pick days, hours, and booking slot intervals.",
	},
	{
		step: "4",
		icon: Bot,
		title: "Launch AI receptionist",
		description: "Publish your page with chat or voice booking.",
	},
];

function NewSalonPage() {
	return (
		<div className="space-y-6">
			<DashboardPageHeader
				icon={PlusCircle}
				title="Create a salon"
				description="Set up a new location and launch your online booking dashboard in minutes."
				actions={
					<Button asChild variant="outline">
						<Link to="/salons">
							All salons
							<ArrowRight className="size-4" />
						</Link>
					</Button>
				}
			/>

			<div className="grid items-start gap-6 xl:grid-cols-12">
				<div className="xl:col-span-8">
					<SalonForm />
				</div>

				<aside className="xl:col-span-4 xl:sticky xl:top-20">
					<Card className="gap-4">
						<CardHeader className="pb-2">
							<CardTitle className="text-base">Quick setup guide</CardTitle>
							<CardDescription>
								Everything you'll manage from the sidebar once your salon is
								created.
							</CardDescription>
						</CardHeader>
						<CardContent>
							<ol className="space-y-4">
								{SETUP_STEPS.map((item) => {
									const Icon = item.icon;
									return (
										<li key={item.step} className="flex items-start gap-3">
											<div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary ring-1 ring-primary/15">
												<Icon className="size-4" />
											</div>
											<div className="space-y-0.5">
												<p className="text-sm font-medium leading-tight">
													{item.step}. {item.title}
												</p>
												<p className="text-xs leading-relaxed text-muted-foreground">
													{item.description}
												</p>
											</div>
										</li>
									);
								})}
							</ol>
						</CardContent>
					</Card>
				</aside>
			</div>
		</div>
	);
}
