import { Check, Clock, Heart, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { CSS, FinalCta, Section, Spot } from "./home-section";


/*
  Same design system as the home sections (theme tokens, light + dark).
  The copy below is written from what the product does. Edit it so it
  tells your real story.
*/

const gradientText =
	"bg-linear-to-r from-chart-5 via-chart-3 to-chart-2 bg-clip-text text-transparent dark:from-chart-3 dark:via-chart-2 dark:to-chart-1";
const icon = "text-primary dark:text-chart-1";

function AboutHero() {
	return (
		<section className="relative overflow-hidden px-5 pb-20 pt-40 text-center sm:pt-48">
			<div className="gw-dots pointer-events-none absolute inset-0" />
			<div className="pointer-events-none absolute left-1/2 top-24 h-80 w-176 max-w-full -translate-x-1/2 rounded-full bg-primary/15 blur-[130px] dark:bg-primary/40" />
			<div className="relative mx-auto max-w-4xl">
				<span className="mb-6 inline-flex items-center gap-2 rounded-full border bg-card/80 px-3.5 py-1.5 text-xs font-medium text-muted-foreground shadow-xs backdrop-blur">
					<span className="size-1.5 rounded-full bg-primary dark:bg-chart-1" />
					About Glowna
				</span>
				<h1 className="text-balance text-5xl font-semibold leading-[1.02] tracking-[-0.035em] text-foreground sm:text-7xl">
					Built for the people
					<br />
					<span className={gradientText}>behind the chair</span>
				</h1>
				<p className="mx-auto mt-7 max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
					Salons, barbershops and spas run on skilled hands and good
					conversations. Glowna handles the booking side, so your team never
					has to stop mid-appointment to answer the phone.
				</p>
			</div>
		</section>
	);
}

function Story() {
	const beliefs = [
		"Clients should get an answer the moment they ask",
		"Your team should never lose focus to a ringing phone",
		"Every booking should be easy to find, change and cancel",
		"If the receptionist doesn't know, it says so",
	];
	return (
		<Section badge="Our story" line1="Why we built" line2="Glowna">
			<div className="grid items-center gap-10 lg:grid-cols-2">
				<div className="space-y-5 text-base leading-relaxed text-muted-foreground">
					<p>
						Most appointments are lost in the gaps: a call that goes to
						voicemail, a message that waits until morning, a note that never
						makes it into the calendar.
					</p>
					<p>
						Glowna closes those gaps. It is an AI receptionist that talks to
						clients by chat or voice, knows your services, staff and opening
						hours, and books only the times you have open.
					</p>
					<p>
						Everything lands in one dashboard, so you stay in control without
						doing the busywork.
					</p>
				</div>

				<Spot className="p-9">
					<Sparkles className={"size-6 " + icon} />
					<h3 className="mt-4 text-2xl font-semibold tracking-tight text-foreground">
						What we believe
					</h3>
					<ul className="mt-6 space-y-4">
						{beliefs.map((b) => (
							<li key={b} className="flex items-start gap-3 text-sm text-foreground">
								<span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary">
									<Check className="size-3 text-primary-foreground" />
								</span>
								{b}
							</li>
						))}
					</ul>
				</Spot>
			</div>
		</Section>
	);
}

function Values() {
	const values = [
		{ icon: Heart, title: "Clients first", text: "Friendly, clear and quick, so every client feels looked after from the first message." },
		{ icon: Clock, title: "Always available", text: "Bookings don't stop when the salon closes. The receptionist is there day and night." },
		{ icon: ShieldCheck, title: "Honest answers", text: "It only offers times that are open and points clients to you when it can't help." },
		{ icon: Zap, title: "Simple to run", text: "Set up your services and hours once. No training and no new tools for your team." },
	];
	return (
		<Section
			badge="Our values"
			line1="The principles"
			line2="we build around"
			text="Small details decide whether a client comes back. These guide every part of the product.">
			<div className="grid gap-5 sm:grid-cols-2">
				{values.map((v) => (
					<Spot key={v.title} className="p-8">
						<span className="flex size-12 items-center justify-center rounded-2xl bg-linear-to-br from-chart-2 to-primary shadow-lg shadow-primary/40">
							<v.icon className="size-6 text-primary-foreground" />
						</span>
						<h3 className="mt-6 text-xl font-semibold tracking-tight text-foreground">{v.title}</h3>
						<p className="mt-2 text-sm leading-relaxed text-muted-foreground">{v.text}</p>
					</Spot>
				))}
			</div>
		</Section>
	);
}

export function AboutSection() {
	return (
		<div className="gw bg-background text-foreground">
			<style>{CSS}</style>
			<AboutHero />
			<Story />
			<Values />
			<FinalCta />
		</div>
	);
}

export default AboutSection;