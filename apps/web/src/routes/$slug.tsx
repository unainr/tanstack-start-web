import { createFileRoute } from "@tanstack/react-router";
import {
	AlertCircle,
	CalendarCheck,
	Clock,
	Mail,
	MapPin,
	Mic,
	Phone,
	Scissors,
	Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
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

// ---------- small UI pieces ----------

// soft glow + faded dot grid behind the whole page
function PageBackdrop() {
	return (
		<div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[560px] overflow-hidden">
			<div className="absolute inset-0 bg-gradient-to-b from-primary/10 via-primary/[0.03] to-transparent" />
			<div
				className="absolute inset-0 opacity-60"
				style={{
					backgroundImage:
						"radial-gradient(color-mix(in oklab, var(--foreground) 14%, transparent) 1px, transparent 1.3px)",
					backgroundSize: "26px 26px",
					WebkitMaskImage: "radial-gradient(70% 70% at 50% 0%, #000, transparent 75%)",
					maskImage: "radial-gradient(70% 70% at 50% 0%, #000, transparent 75%)",
				}}
			/>
		</div>
	);
}

function SectionTitle({ title, count }: { title: string; count?: number }) {
	return (
		<div className="flex items-center gap-3">
			<h2 className="text-xl font-semibold tracking-tight sm:text-2xl">{title}</h2>
			{count !== undefined && <Badge variant="secondary">{count}</Badge>}
			<span className="h-px flex-1 bg-border" />
		</div>
	);
}

function PageSkeleton() {
	return (
		<div className="mx-auto max-w-6xl animate-pulse space-y-8 p-4 py-8 sm:py-10" aria-busy="true">
			{/* hero */}
			<div className="space-y-6 rounded-[2rem] border bg-card p-6 sm:p-10">
				<div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-8">
					<div className="size-24 shrink-0 rounded-3xl bg-muted sm:size-32" />
					<div className="w-full space-y-3">
						<div className="h-9 w-2/3 rounded-lg bg-muted sm:h-12" />
						<div className="h-4 w-full max-w-xl rounded bg-muted" />
						<div className="h-4 w-4/5 max-w-lg rounded bg-muted" />
						<div className="flex flex-wrap gap-2 pt-1">
							<div className="h-8 w-40 rounded-full bg-muted" />
							<div className="h-8 w-32 rounded-full bg-muted" />
						</div>
						<div className="h-11 w-36 rounded-md bg-muted" />
					</div>
				</div>
				<div className="grid grid-cols-3 gap-3 border-t pt-5">
					<div className="h-12 rounded-lg bg-muted" />
					<div className="h-12 rounded-lg bg-muted" />
					<div className="h-12 rounded-lg bg-muted" />
				</div>
			</div>
			{/* body */}
			<div className="grid gap-8 lg:grid-cols-5">
				<div className="h-96 rounded-3xl bg-muted lg:order-last lg:col-span-2" />
				<div className="space-y-4 lg:col-span-3">
					<div className="h-7 w-40 rounded bg-muted" />
					<div className="h-72 rounded-2xl bg-muted" />
					<div className="h-7 w-44 rounded bg-muted" />
					<div className="grid gap-3 sm:grid-cols-2">
						<div className="h-24 rounded-2xl bg-muted" />
						<div className="h-24 rounded-2xl bg-muted" />
					</div>
				</div>
			</div>
		</div>
	);
}

// ---------- page ----------

function PublicSalonPage() {
	const { slug } = Route.useParams();
	const { data, isLoading, isError } = usePublicSalon(slug);

	if (isLoading) return <PageSkeleton />;

	if (isError || !data) {
		return (
			<div className="relative flex min-h-[70vh] items-center justify-center p-6">
				<PageBackdrop />
				<div className="w-full max-w-md space-y-4 rounded-3xl border bg-card p-8 text-center shadow-sm">
					<div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
						<AlertCircle className="size-7" />
					</div>
					<div className="space-y-1.5">
						<h1 className="text-2xl font-semibold tracking-tight">This page isn't available</h1>
						<p className="text-sm text-muted-foreground">
							The salon may be offline or the link may be wrong.
						</p>
					</div>
				</div>
			</div>
		);
	}

	const { salon, services, staff } = data;
	const bookingOn = salon.agentMode !== "disabled";
	const modeLabel = salon.agentMode === "voice" ? "Voice booking" : "AI chat booking";

	// quick facts shown at the bottom of the hero (only what we actually know)
	const stats: { label: string; value: string }[] = [];
	if (services.length > 0) stats.push({ label: services.length === 1 ? "Service" : "Services", value: String(services.length) });
	if (staff.length > 0) stats.push({ label: staff.length === 1 ? "Team member" : "Team members", value: String(staff.length) });
	if (bookingOn) stats.push({ label: "Booking", value: salon.agentMode === "voice" ? "Voice" : "Chat" });

	return (
		<div className="relative min-h-screen bg-background">
			<PageBackdrop />

			<main className="mx-auto max-w-6xl space-y-10 p-4 py-6 sm:space-y-12 sm:py-10">
				{/* Hero */}
				<header className="relative isolate overflow-hidden rounded-[2rem] border bg-card shadow-sm animate-in fade-in-0 slide-in-from-bottom-2 duration-500">
					<div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-br from-primary/15 via-primary/4 to-transparent" />
					<div aria-hidden className="pointer-events-none absolute -right-20 -top-24 -z-10 size-80 rounded-full bg-primary/15 blur-3xl" />
					<div aria-hidden className="pointer-events-none absolute -bottom-28 -left-16 -z-10 size-72 rounded-full bg-primary/10 blur-3xl" />

					<div className="p-6 sm:p-10">
						<div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-8">
							{salon.logo ? (
								<img
									src={salon.logo}
									alt={salon.name}
									className="size-24 shrink-0 rounded-3xl border bg-background object-cover shadow-lg ring-4 ring-background sm:size-32"
								/>
							) : (
								<div className="flex size-24 shrink-0 items-center justify-center rounded-3xl bg-gradient-to-br from-primary to-primary/70 text-4xl font-semibold text-primary-foreground shadow-lg ring-4 ring-background sm:size-32 sm:text-5xl">
									{salon.name[0]?.toUpperCase()}
								</div>
							)}

							<div className="min-w-0 space-y-4">
								{bookingOn && (
									<span className="inline-flex items-center gap-2 rounded-full border bg-background/70 px-3 py-1 text-xs font-medium backdrop-blur">
										<span className="relative flex size-2">
											<span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500/60" />
											<span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
										</span>
										Online booking available
									</span>
								)}

								<h1 className="text-balance text-3xl font-bold tracking-tight sm:text-5xl">
									{salon.name}
								</h1>

								{salon.description && (
									<p className="max-w-2xl text-pretty text-base text-muted-foreground sm:text-lg">
										{salon.description}
									</p>
								)}

								<div className="flex flex-wrap gap-2 text-sm">
									{salon.address && (
										<span className="inline-flex max-w-full items-center gap-2 rounded-full border bg-background/70 px-3 py-1.5 backdrop-blur">
											<MapPin className="size-4 shrink-0 text-primary" />
											<span className="truncate">{salon.address}</span>
										</span>
									)}
									{salon.phone && (
										<a
											href={`tel:${salon.phone}`}
											className="inline-flex items-center gap-2 rounded-full border bg-background/70 px-3 py-1.5 backdrop-blur transition-colors hover:bg-background">
											<Phone className="size-4 shrink-0 text-primary" /> {salon.phone}
										</a>
									)}
									{salon.email && (
										<a
											href={`mailto:${salon.email}`}
											className="inline-flex max-w-full items-center gap-2 rounded-full border bg-background/70 px-3 py-1.5 backdrop-blur transition-colors hover:bg-background">
											<Mail className="size-4 shrink-0 text-primary" />
											<span className="truncate">{salon.email}</span>
										</a>
									)}
								</div>

								<div className="flex flex-wrap items-center gap-3 pt-1">
									{bookingOn && (
										<Button asChild size="lg" className="rounded-full px-6 shadow-md shadow-primary/25">
											<a href="#book">
												<CalendarCheck className="size-4" /> Book now
											</a>
										</Button>
									)}
									{salon.phone && (
										<Button asChild size="lg" variant="outline" className="rounded-full bg-background/70 px-6 backdrop-blur">
											<a href={`tel:${salon.phone}`}>
												<Phone className="size-4" /> Call us
											</a>
										</Button>
									)}
								</div>
							</div>
						</div>

						{stats.length > 0 && (
							<dl className="mt-8 grid grid-cols-3 gap-3 border-t pt-6">
								{stats.map((s) => (
									<div key={s.label} className="rounded-2xl bg-background/60 px-3 py-3 text-center backdrop-blur sm:px-4">
										<dd className="text-xl font-semibold tracking-tight sm:text-2xl">{s.value}</dd>
										<dt className="text-xs text-muted-foreground sm:text-sm">{s.label}</dt>
									</div>
								))}
							</dl>
						)}
					</div>
				</header>

				<div className="grid gap-8 lg:grid-cols-5 lg:gap-10">
					{/* Booking panel: first on mobile, sticky on desktop */}
					<section id="book" className="order-first scroll-mt-6 lg:order-last lg:col-span-2">
						<div className="space-y-4 lg:sticky lg:top-6">
							{bookingOn && (
								<div className="flex items-center gap-3">
									<span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-md shadow-primary/25">
										{salon.agentMode === "voice" ? <Mic className="size-5" /> : <Sparkles className="size-5" />}
									</span>
									<div className="min-w-0">
										<h2 className="font-semibold leading-tight tracking-tight">
											{salon.agentMode === "voice" ? "Book by voice" : "Book with our AI receptionist"}
										</h2>
										<p className="text-xs text-muted-foreground sm:text-sm">
											{salon.agentMode === "voice"
												? "Just talk, no typing or sign-up needed"
												: "Quick and easy, no sign-up needed"}
										</p>
									</div>
								</div>
							)}

							{salon.agentMode === "chat" && (
								<div className="relative">
									<div aria-hidden className="pointer-events-none absolute -inset-3 -z-10 rounded-[2rem] bg-primary/10 blur-2xl" />
									<ChatPanel slug={slug} salonName={salon.name} />
								</div>
							)}

							{salon.agentMode === "voice" && (
								<div className="relative">
									<div aria-hidden className="pointer-events-none absolute -inset-3 -z-10 rounded-[2rem] bg-primary/10 blur-2xl" />
									<VoicePanel slug={slug} />
								</div>
							)}

							{salon.agentMode === "disabled" && (
								<Card className="overflow-hidden rounded-3xl">
									<CardHeader>
										<CardTitle>Online booking is unavailable</CardTitle>
										<CardDescription>
											Please contact the salon directly to book your appointment.
										</CardDescription>
									</CardHeader>
									{(salon.phone || salon.email) && (
										<CardContent className="flex flex-wrap gap-2">
											{salon.phone && (
												<Button asChild className="rounded-full">
													<a href={`tel:${salon.phone}`}>
														<Phone className="size-4" /> Call us
													</a>
												</Button>
											)}
											{salon.email && (
												<Button asChild variant="outline" className="rounded-full">
													<a href={`mailto:${salon.email}`}>
														<Mail className="size-4" /> Email us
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
					<div className="space-y-10 lg:col-span-3">
						<section className="space-y-4">
							<SectionTitle title="Services" count={services.length} />
							<Card className="overflow-hidden rounded-2xl py-0 shadow-sm">
								{services.length === 0 ? (
									<div className="flex flex-col items-center gap-2 p-10 text-center">
										<span className="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
											<Scissors className="size-5" />
										</span>
										<p className="text-sm text-muted-foreground">No services listed yet.</p>
									</div>
								) : (
									<ul className="divide-y">
										{services.map((service) => (
											<li
												key={service.id}
												className="group flex items-center gap-4 p-4 transition-colors hover:bg-muted/40 sm:p-5">
												<span className="hidden size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary sm:flex">
													<Scissors className="size-5" />
												</span>

												<div className="min-w-0 flex-1">
													<p className="font-medium">{service.name}</p>
													{service.description && (
														<p className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">
															{service.description}
														</p>
													)}
													<p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-0.5 text-xs text-muted-foreground">
														<Clock className="size-3.5" /> {formatDuration(service.durationMin)}
													</p>
												</div>

												<div className="flex shrink-0 flex-col items-end gap-2">
													<p className="font-semibold tabular-nums">
														{formatPrice(service.priceMinor, salon.currency)}
													</p>
													{bookingOn && (
														<Button
															asChild
															variant="ghost"
															size="sm"
															className="h-7 rounded-full px-3 text-xs opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100">
															<a href="#book">Book</a>
														</Button>
													)}
												</div>
											</li>
										))}
									</ul>
								)}
							</Card>
						</section>

						{staff.length > 0 && (
							<section className="space-y-4">
								<SectionTitle title="Meet the team" count={staff.length} />
								<div className="grid gap-3 sm:grid-cols-2">
									{staff.map((member) => (
										<Card
											key={member.id}
											className="group rounded-2xl py-0 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md">
											<CardContent className="flex items-center gap-4 p-4">
												{member.image ? (
													<img
														src={member.image}
														alt={member.name}
														className="size-16 shrink-0 rounded-full border object-cover ring-2 ring-primary/15 ring-offset-2 ring-offset-card"
													/>
												) : (
													<div className="flex size-16 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-primary to-primary/70 text-xl font-semibold text-primary-foreground ring-2 ring-primary/15 ring-offset-2 ring-offset-card">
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

				<footer className="flex flex-col items-center justify-between gap-2 border-t pt-6 text-center text-xs text-muted-foreground sm:flex-row sm:text-left">
					<p>
						© {new Date().getFullYear()} {salon.name}
					</p>
					{salon.address && (
						<p className="flex items-center gap-1.5">
							<MapPin className="size-3.5" /> {salon.address}
						</p>
					)}
				</footer>
			</main>
		</div>
	);
}