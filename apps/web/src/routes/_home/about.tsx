import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Bot, CalendarCheck, Info, Scissors, Users } from "lucide-react";

import { DashboardPageHeader } from "#/components/layouts/dashboard-primitives";
import { Button } from "#/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";

export const Route = createFileRoute("/_home/about")({
	component: About,
});

const HIGHLIGHTS = [
	{
		icon: CalendarCheck,
		title: "Smart appointments",
		description:
			"Track upcoming, past, and cancelled bookings with instant slot updates.",
	},
	{
		icon: Scissors,
		title: "Services & pricing",
		description:
			"Manage durations, pricing, currencies, and active status effortlessly.",
	},
	{
		icon: Users,
		title: "Team management",
		description:
			"Keep staff profiles, specialties, and availability organized in one view.",
	},
	{
		icon: Bot,
		title: "AI receptionist",
		description:
			"Let customers book 24/7 over chat or voice directly from your public link.",
	},
];

function About() {
	return (
		<main className="mx-auto w-full max-w-5xl space-y-6 px-4 py-10 sm:px-6">
			<DashboardPageHeader
				icon={Info}
				title="About TraceLayer"
				description="Your all-in-one dashboard for salon bookings, staff schedules, and AI receptionists."
				actions={
					<Button asChild>
						<Link to="/salons">
							Go to dashboard
							<ArrowRight className="size-4" />
						</Link>
					</Button>
				}
			/>

			<div className="grid gap-4 sm:grid-cols-2">
				{HIGHLIGHTS.map((item) => {
					const Icon = item.icon;
					return (
						<Card key={item.title} className="gap-3">
							<CardHeader className="flex flex-row items-center gap-3 pb-0">
								<div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/15">
									<Icon className="size-5" />
								</div>
								<div>
									<CardTitle className="text-base">{item.title}</CardTitle>
								</div>
							</CardHeader>
							<CardContent>
								<CardDescription className="text-sm leading-relaxed">
									{item.description}
								</CardDescription>
							</CardContent>
						</Card>
					);
				})}
			</div>
		</main>
	);
}
