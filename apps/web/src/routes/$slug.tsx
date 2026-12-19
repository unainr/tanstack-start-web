import { createFileRoute } from "@tanstack/react-router";
import {
	CalendarCheck,
	Clock,
	Mail,
	MapPin,
	Mic,
	Phone,
	Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { formatDuration, formatPrice } from "@/lib/format";
import { usePublicSalon } from "#/hooks/use-public-salon";
import { ChatPanel } from "#/components/chat-panel"; // adjust to wherever you saved it
import { VoicePanel } from "#/components/voice-panel";

export const Route = createFileRoute("/$slug")({
	component: PublicSalonPage,
});

function PageSkeleton() {
	return (
		<div className="mx-auto max-w-5xl animate-pulse space-y-6 p-4 py-10">
			<div className="h-56 rounded-3xl bg-muted" />
			<div className="grid gap-6 lg:grid-cols-5">
				<div className="space-y-4 lg:col-span-3">
					<div className="h-64 rounded-2xl bg-muted" />
					<div className="h-40 rounded-2xl bg-muted" />
				</div>
				<div className="h-96 rounded-2xl bg-muted lg:col-span-2" />
			</div>
		</div>
	);
}

function PublicSalonPage() {
	const { slug } = Route.useParams();
	const { data, isLoading, isError } = usePublicSalon(slug);

	if (isLoading) return <PageSkeleton />;

	if (isError || !data) {
		return (
			<div className="flex min-h-[60vh] flex-col items-center justify-center gap-2 p-8 text-center">
				<h1 className="text-2xl font-semibold">This page isn't available</h1>
				<p className="text-muted-foreground">
					The salon may be offline or the link may be wrong.
				</p>
			</div>
		);
	}

	const { salon, services, staff } = data;

	return (
		<div className="min-h-screen bg-background">
			<main className="mx-auto max-w-5xl space-y-8 p-4 py-8 sm:py-10">
				{/* Hero */}
				<header className="relative overflow-hidden rounded-3xl border bg-primary/5 p-6 sm:p-10">
					<div className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-primary/10 blur-3xl" />

					<div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
						{salon.logo ? (
							<img
								src={salon.logo}
								alt={salon.name}
								className="size-24 shrink-0 rounded-2xl border bg-background object-cover shadow-sm sm:size-28"
							/>
						) : (
							<div className="flex size-24 shrink-0 items-center justify-center rounded-2xl border bg-background text-3xl font-semibold shadow-sm sm:size-28">
								{salon.name[0]?.toUpperCase()}
							</div>
						)}

						<div className="min-w-0 space-y-3">
							<h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
								{salon.name}
							</h1>
							{salon.description && (
								<p className="max-w-xl text-muted-foreground">
									{salon.description}
								</p>
							)}

							<div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
								{salon.address && (
									<span className="flex items-center gap-1.5">
										<MapPin className="size-4" /> {salon.address}
									</span>
								)}
								{salon.phone && (
									<a
										href={`tel:${salon.phone}`}
										className="flex items-center gap-1.5 hover:text-foreground">
										<Phone className="size-4" /> {salon.phone}
									</a>
								)}
								{salon.email && (
									<a
										href={`mailto:${salon.email}`}
										className="flex items-center gap-1.5 hover:text-foreground">
										<Mail className="size-4" /> {salon.email}
									</a>
								)}
							</div>

							{salon.agentMode !== "disabled" && (
								<Button asChild size="lg" className="mt-1">
									<a href="#book">
										<CalendarCheck className="mr-2 size-4" /> Book now
									</a>
								</Button>
							)}
						</div>
					</div>
				</header>

				<div className="grid gap-6 lg:grid-cols-5">
					{/* Booking panel: first on mobile, sticky on desktop */}
					<section
						id="book"
						className="order-first scroll-mt-6 lg:order-last lg:col-span-2">
						<div className="space-y-3 lg:sticky lg:top-6">
							{salon.agentMode === "chat" && (
								<>
									<div className="flex items-center gap-2">
										<span className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-primary">
											<Sparkles className="size-4" />
										</span>
										<div>
											<h2 className="font-semibold leading-tight">
												Book with our AI receptionist
											</h2>
											<p className="text-xs text-muted-foreground">
												Quick and easy, no sign-up needed
											</p>
										</div>
									</div>
									<ChatPanel slug={slug} salonName={salon.name} />
								</>
							)}

							{salon.agentMode === "voice" && (
								<>
									<div className="flex items-center gap-2">
										<span className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-primary">
											<Mic className="size-4" />
										</span>
										<div>
											<h2 className="font-semibold leading-tight">
												Book by voice
											</h2>
											<p className="text-xs text-muted-foreground">
												Just talk, no typing or sign-up needed
											</p>
										</div>
									</div>
									<VoicePanel slug={slug} />
								</>
							)}

							{salon.agentMode === "disabled" && (
								<Card>
									<CardHeader>
										<CardTitle>Online booking is unavailable</CardTitle>
										<CardDescription>
											Please contact the salon directly to book your
											appointment.
										</CardDescription>
									</CardHeader>
									{(salon.phone || salon.email) && (
										<CardContent className="flex flex-wrap gap-2">
											{salon.phone && (
												<Button asChild>
													<a href={`tel:${salon.phone}`}>
														<Phone className="mr-2 size-4" /> Call us
													</a>
												</Button>
											)}
											{salon.email && (
												<Button asChild variant="outline">
													<a href={`mailto:${salon.email}`}>
														<Mail className="mr-2 size-4" /> Email us
													</a>
												</Button>
											)}
										</CardContent>
									)}
								</Card>
							)}
						</div>
					</section>

					{/* Services + team */}
					<div className="space-y-8 lg:col-span-3">
						<section className="space-y-3">
							<h2 className="text-xl font-semibold">Services</h2>
							<Card className="overflow-hidden py-0">
								{services.length === 0 ? (
									<p className="p-6 text-sm text-muted-foreground">
										No services listed yet.
									</p>
								) : (
									<ul className="divide-y">
										{services.map((service) => (
											<li
												key={service.id}
												className="flex items-start justify-between gap-4 p-4 sm:p-5">
												<div className="min-w-0">
													<p className="font-medium">{service.name}</p>
													{service.description && (
														<p className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">
															{service.description}
														</p>
													)}
													<p className="mt-1.5 flex items-center gap-1 text-xs text-muted-foreground">
														<Clock className="size-3.5" />{" "}
														{formatDuration(service.durationMin)}
													</p>
												</div>
												<p className="shrink-0 font-semibold">
													{formatPrice(service.priceMinor, salon.currency)}
												</p>
											</li>
										))}
									</ul>
								)}
							</Card>
						</section>

						{staff.length > 0 && (
							<section className="space-y-3">
								<h2 className="text-xl font-semibold">Meet the team</h2>
								<div className="grid gap-3 sm:grid-cols-2">
									{staff.map((member) => (
										<Card key={member.id} className="py-0">
											<CardContent className="flex items-center gap-4 p-4">
												{member.image ? (
													<img
														src={member.image}
														alt={member.name}
														className="size-14 shrink-0 rounded-full border object-cover"
													/>
												) : (
													<div className="flex size-14 shrink-0 items-center justify-center rounded-full border bg-muted text-lg font-semibold">
														{member.name[0]?.toUpperCase()}
													</div>
												)}
												<div className="min-w-0">
													<p className="truncate font-medium">{member.name}</p>
													{member.specialty && (
														<p className="line-clamp-2 text-sm text-muted-foreground">
															{member.specialty}
														</p>
													)}
												</div>
											</CardContent>
										</Card>
									))}
								</div>
							</section>
						)}
					</div>
				</div>

				<footer className="border-t pt-6 text-center text-xs text-muted-foreground">
					© {new Date().getFullYear()} {salon.name}
				</footer>
			</main>
		</div>
	);
}
