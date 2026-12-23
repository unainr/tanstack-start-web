import { useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AlertCircle, CalendarCheck, Clock, Mail, MapPin, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDuration, formatPrice } from "@/lib/format";
import { usePublicSalon } from "#/hooks/use-public-salon";
import { ChatPanel } from "#/components/chat-panel";
import { VoicePanel } from "#/components/voice-panel";

export const Route = createFileRoute("/$slug")({
	component: PublicSalonPage,
});

// ---------- small pieces ----------

// photo, or the first letter on the brand color
function Avatar({
	src,
	name,
	className,
}: {
	src: string | null;
	name: string;
	className: string;
}) {
	if (src) return <img src={src} alt="" className={`${className} object-cover`} />;
	return (
		<div
			aria-hidden
			className={`${className} flex items-center justify-center bg-primary font-semibold text-primary-foreground`}>
			{name[0]?.toUpperCase()}
		</div>
	);
}

function PageSkeleton() {
	return (
		<div aria-busy="true" className="animate-pulse">
			<div className="h-14 border-b" />
			<div className="mx-auto max-w-6xl space-y-4 px-4 pb-12 pt-16">
				<div className="h-12 w-2/3 rounded-lg bg-muted" />
				<div className="h-5 w-full max-w-xl rounded bg-muted" />
				<div className="h-5 w-3/5 max-w-md rounded bg-muted" />
				<div className="h-11 w-36 rounded-full bg-muted" />
			</div>
			<div className="mx-auto grid max-w-6xl gap-10 px-4 lg:grid-cols-5">
				<div className="h-96 rounded-2xl bg-muted lg:order-last lg:col-span-2" />
				<div className="space-y-4 lg:col-span-3">
					<div className="h-6 w-28 rounded bg-muted" />
					<div className="h-64 rounded-2xl bg-muted" />
				</div>
			</div>
		</div>
	);
}

// ---------- page ----------

function PublicSalonPage() {
	const { slug } = Route.useParams();
	const { data, isLoading, isError } = usePublicSalon(slug);

	// the browser tab shows the salon's name
	useEffect(() => {
		if (data) document.title = `${data.salon.name} · Book online`;
	}, [data]);

	if (isLoading) return <PageSkeleton />;

	if (isError || !data) {
		return (
			<div className="flex min-h-[70vh] items-center justify-center p-6">
				<div className="max-w-sm space-y-3 text-center">
					<div className="mx-auto flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
						<AlertCircle className="size-6" />
					</div>
					<h1 className="text-2xl font-semibold tracking-tight">This page isn't available</h1>
					<p className="text-sm text-muted-foreground">
						The salon may be offline, or the link may be wrong.
					</p>
				</div>
			</div>
		);
	}

	const { salon, services, staff } = data;
	const bookingOn = salon.agentMode !== "disabled";
	const mapsUrl = salon.address
		? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(salon.address)}`
		: null;

	return (
		<div className="relative isolate min-h-screen bg-background">
			{/* top bar */}
			<header className="sticky top-0 z-30 border-b bg-background/80 backdrop-blur-md">
				<div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4">
					<div className="flex min-w-0 items-center gap-3">
						<Avatar src={salon.logo} name={salon.name} className="size-8 shrink-0 rounded-lg text-sm" />
						<span className="truncate font-semibold tracking-tight">{salon.name}</span>
					</div>

					{bookingOn ? (
						<Button asChild size="sm" className="rounded-full px-4">
							<a href="#book">Book now</a>
						</Button>
					) : salon.phone ? (
						<Button asChild size="sm" variant="outline" className="rounded-full px-4">
							<a href={`tel:${salon.phone}`}>
								<Phone className="size-4" /> Call
							</a>
						</Button>
					) : null}
				</div>
			</header>

			{/* hero */}
			<section className="relative">
				<div
					aria-hidden
					className="absolute inset-x-0 top-0 -z-10 h-110"
					style={{
						background:
							"radial-gradient(60% 70% at 50% 0%, color-mix(in oklab, var(--primary) 13%, transparent), transparent)",
					}}
				/>
				<div className="mx-auto max-w-6xl px-4 pb-12 pt-12 sm:pb-16 sm:pt-20">
					<div className="max-w-3xl space-y-6 animate-in fade-in-0 slide-in-from-bottom-2 duration-500 motion-reduce:animate-none">
						<h1 className="text-balance text-4xl font-semibold tracking-tight sm:text-6xl">
							{salon.name}
						</h1>

						{salon.description && (
							<p className="max-w-2xl text-pretty text-lg text-muted-foreground">
								{salon.description}
							</p>
						)}

						<ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
							{mapsUrl && (
								<li>
									<a
										href={mapsUrl}
										target="_blank"
										rel="noreferrer"
										className="inline-flex items-start gap-2 transition-colors hover:text-foreground">
										<MapPin className="mt-0.5 size-4 shrink-0" />
										<span>{salon.address}</span>
									</a>
								</li>
							)}
							{salon.phone && (
								<li>
									<a
										href={`tel:${salon.phone}`}
										className="inline-flex items-center gap-2 transition-colors hover:text-foreground">
										<Phone className="size-4 shrink-0" /> {salon.phone}
									</a>
								</li>
							)}
							{salon.email && (
								<li>
									<a
										href={`mailto:${salon.email}`}
										className="inline-flex items-center gap-2 transition-colors hover:text-foreground">
										<Mail className="size-4 shrink-0" /> {salon.email}
									</a>
								</li>
							)}
						</ul>

						{bookingOn && (
							<Button asChild size="lg" className="rounded-full px-7 shadow-sm">
								<a href="#book">
									<CalendarCheck className="size-4" /> Book an appointment
								</a>
							</Button>
						)}
					</div>
				</div>
			</section>

			{/* content */}
			<main className="mx-auto max-w-6xl px-4 pb-16">
				<div className="grid gap-10 lg:grid-cols-5 lg:gap-14">
					{/* booking: first on mobile, sticky on desktop */}
					<section id="book" className="order-first scroll-mt-20 lg:order-last lg:col-span-2">
						<div className="space-y-4 lg:sticky lg:top-20">
							{salon.agentMode === "chat" && (
								<>
									<div className="space-y-1">
										<h2 className="text-lg font-semibold tracking-tight">Book an appointment</h2>
										<p className="text-sm text-muted-foreground">
											Chat with our AI receptionist. No sign-up needed.
										</p>
									</div>
									<ChatPanel slug={slug} salonName={salon.name} />
								</>
							)}

							{salon.agentMode === "voice" && (
								<>
									<div className="space-y-1">
										<h2 className="text-lg font-semibold tracking-tight">Book by voice</h2>
										<p className="text-sm text-muted-foreground">
											Talk to our AI receptionist. No sign-up needed.
										</p>
									</div>
									<VoicePanel slug={slug} />
								</>
							)}

							{salon.agentMode === "disabled" && (
								<div className="space-y-4 rounded-2xl border bg-card p-6">
									<div className="space-y-1">
										<h2 className="font-semibold tracking-tight">Online booking is unavailable</h2>
										<p className="text-sm text-muted-foreground">
											Please contact the salon directly to book your appointment.
										</p>
									</div>
									{(salon.phone || salon.email) && (
										<div className="flex flex-wrap gap-2">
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
										</div>
									)}
								</div>
							)}
						</div>
					</section>

					{/* services + team */}
					<div className="space-y-12 lg:col-span-3">
						<section className="space-y-4">
							<h2 className="text-lg font-semibold tracking-tight">Services</h2>
							<div className="overflow-hidden rounded-2xl border bg-card">
								{services.length === 0 ? (
									<p className="p-8 text-center text-sm text-muted-foreground">
										No services listed yet.
									</p>
								) : (
									<ul className="divide-y">
										{services.map((service) => (
											<li
												key={service.id}
												className="flex items-start justify-between gap-6 px-5 py-4">
												<div className="min-w-0">
													<p className="font-medium">{service.name}</p>
													{service.description && (
														<p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
															{service.description}
														</p>
													)}
													<p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
														<Clock className="size-3.5" /> {formatDuration(service.durationMin)}
													</p>
												</div>
												<p className="shrink-0 font-semibold tabular-nums">
													{formatPrice(service.priceMinor, salon.currency)}
												</p>
											</li>
										))}
									</ul>
								)}
							</div>
						</section>

						{staff.length > 0 && (
							<section className="space-y-4">
								<h2 className="text-lg font-semibold tracking-tight">Our team</h2>
								<ul className="grid gap-3 sm:grid-cols-2">
									{staff.map((member) => (
										<li
											key={member.id}
											className="flex items-center gap-4 rounded-2xl border bg-card p-4">
											<Avatar
												src={member.image}
												name={member.name}
												className="size-12 shrink-0 rounded-full text-lg"
											/>
											<div className="min-w-0">
												<p className="truncate font-medium">{member.name}</p>
												{member.specialty && (
													<p className="line-clamp-2 text-sm text-muted-foreground">
														{member.specialty}
													</p>
												)}
											</div>
										</li>
									))}
								</ul>
							</section>
						)}
					</div>
				</div>
			</main>

			<footer className="border-t py-6 text-center text-xs text-muted-foreground">
				© {new Date().getFullYear()} {salon.name}
			</footer>
		</div>
	);
}