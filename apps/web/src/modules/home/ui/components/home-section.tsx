import { Link } from "@tanstack/react-router";
import {
	CalendarCheck,
	Check,
	ChevronDown,
	Link2,
	MessageSquare,
	Mic,
	Phone,
	Scissors,
	Sparkles,
	Ticket,
	UserRound,
	X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties, MouseEvent, ReactNode } from "react";

/*
  Built on your own theme tokens from index.css:
  background / foreground / card / border / muted-foreground / primary / chart-1..5.
  Nothing is hard-coded, so light and dark mode (the `.dark` class) work automatically.

  CSS, Section, Spot, Reveal and FinalCta are exported so AboutPage can reuse them.
*/

export const CSS = `
.gw{
  --gw-accent:var(--chart-4);
  --gw-line:color-mix(in oklab,var(--foreground) 12%,transparent);
  --gw-dot:color-mix(in oklab,var(--foreground) 14%,transparent);
}
.dark .gw{--gw-accent:var(--chart-1);--gw-dot:color-mix(in oklab,var(--foreground) 10%,transparent)}
@property --a{syntax:"<angle>";inherits:false;initial-value:0deg}
@keyframes gw-angle{to{--a:360deg}}
@keyframes gw-wave{0%,100%{transform:scaleY(.25)}50%{transform:scaleY(1)}}
@keyframes gw-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
@keyframes gw-marquee{from{transform:translateX(0)}to{transform:translateX(-50%)}}
@keyframes gw-rise{from{opacity:0;transform:translateY(24px) scale(.98)}to{opacity:1;transform:none}}
@keyframes gw-fade{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}
@keyframes gw-shine{from{background-position:0% 50%}to{background-position:100% 50%}}
@keyframes gw-sheen{0%{transform:translateX(-120%) skewX(-20deg)}60%,100%{transform:translateX(320%) skewX(-20deg)}}
.gw-wave{animation:gw-wave 1.1s ease-in-out infinite;transform-origin:center}
.gw-float{animation:gw-float 5s ease-in-out infinite}
.gw-marquee{animation:gw-marquee 36s linear infinite}
.gw-marquee:hover{animation-play-state:paused}
.gw-rise{animation:gw-rise .8s cubic-bezier(.22,1,.36,1) var(--d,0ms) backwards}
.gw-hide{opacity:0}
.gw-shine{background-size:200% 100%;animation:gw-shine 6s ease-in-out infinite alternate}
.gw-sheen{position:relative;overflow:hidden}
.gw-sheen::after{content:"";position:absolute;inset:0;width:35%;pointer-events:none;
  background:linear-gradient(90deg,transparent,rgb(255 255 255 / .65),transparent);animation:gw-sheen 3.6s ease-in-out infinite}
.gw-dots{background-image:radial-gradient(var(--gw-dot) 1px,transparent 1px);background-size:22px 22px;
  mask-image:radial-gradient(ellipse at center,black 25%,transparent 72%)}
.gw-spot::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .35s;
  background:radial-gradient(360px circle at var(--mx,50%) var(--my,0%),color-mix(in oklab,var(--chart-3) 24%,transparent),transparent 62%)}
.gw-spot:hover::before{opacity:1}
.gw-ring{position:relative}
.gw-ring::after{content:"";position:absolute;inset:-1px;border-radius:inherit;padding:1px;pointer-events:none;
  background:conic-gradient(from var(--a),transparent 0 68%,var(--gw-accent) 86%,transparent 100%);
  -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;
  animation:gw-angle 7s linear infinite}
details>summary::-webkit-details-marker{display:none}
details[open] .gw-chev{transform:rotate(180deg)}
details[open]>p{animation:gw-fade .35s ease}
@media (prefers-reduced-motion:reduce){
  .gw-wave,.gw-float,.gw-marquee,.gw-ring::after,.gw-rise,.gw-shine,.gw-sheen::after{animation:none!important}
  .gw-hide{opacity:1}
}
`;

const gradientText =
	"gw-shine bg-linear-to-r from-chart-5 via-chart-3 to-chart-2 bg-clip-text text-transparent dark:from-chart-3 dark:via-chart-2 dark:to-chart-1";
const icon = "text-primary dark:text-chart-1";

/* ---------- animation helpers ---------- */

// true once the element has scrolled into view (fires once)
function useInView<T extends HTMLElement>() {
	const ref = useRef<T>(null);
	const [seen, setSeen] = useState(false);
	useEffect(() => {
		const el = ref.current;
		if (!el) return;
		if (typeof IntersectionObserver === "undefined") {
			setSeen(true);
			return;
		}
		const io = new IntersectionObserver(
			([e]) => {
				if (e.isIntersecting) {
					setSeen(true);
					io.disconnect();
				}
			},
			{ threshold: 0.15, rootMargin: "0px 0px -8% 0px" },
		);
		io.observe(el);
		return () => io.disconnect();
	}, []);
	return [ref, seen] as const;
}

const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

// fades + rises into view, with an optional stagger delay
export function Reveal({
	children,
	delay = 0,
	className = "",
}: {
	children: ReactNode;
	delay?: number;
	className?: string;
}) {
	const [ref, seen] = useInView<HTMLDivElement>();
	return (
		<div ref={ref} style={d(delay)} className={(seen ? "gw-rise " : "gw-hide ") + className}>
			{children}
		</div>
	);
}

/* ---------- shared bits ---------- */

// premium card: hairline top highlight, cursor spotlight, scroll-in + hover lift
export function Spot({
	className = "",
	delay = 0,
	children,
}: {
	className?: string;
	delay?: number;
	children: ReactNode;
}) {
	const [ref, seen] = useInView<HTMLDivElement>();
	const move = (e: MouseEvent<HTMLDivElement>) => {
		const r = e.currentTarget.getBoundingClientRect();
		e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
		e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
	};
	return (
		<div
			ref={ref}
			onMouseMove={move}
			style={d(delay)}
			className={
				(seen ? "gw-rise " : "gw-hide ") +
				"gw-spot relative overflow-hidden rounded-3xl border bg-card p-7 shadow-[0_1px_2px_rgb(0_0_0/.04),0_18px_40px_-20px_color-mix(in_oklab,var(--primary)_35%,transparent)] transition-[border-color,translate] duration-300 hover:-translate-y-1 hover:border-primary/40 motion-reduce:hover:translate-y-0 dark:bg-card/70 dark:shadow-[inset_0_1px_0_0_rgb(255_255_255/.06)] " +
				className
			}>
			<div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-linear-to-r from-transparent via-primary/50 to-transparent dark:via-chart-1/50" />
			{children}
		</div>
	);
}

export function Section({
	id,
	badge,
	line1,
	line2,
	text,
	children,
}: {
	id?: string;
	badge?: string;
	line1: string;
	line2?: string;
	text?: string;
	children: ReactNode;
}) {
	return (
		<section id={id} className="relative px-5 py-24 sm:py-32">
			<div className="pointer-events-none absolute left-1/2 top-8 h-72 w-160 max-w-full -translate-x-1/2 rounded-full bg-primary/15 blur-[120px] dark:bg-primary/40" />
			<div className="relative mx-auto max-w-6xl">
				<Reveal className="mx-auto mb-16 max-w-3xl text-center">
					{badge && (
						<span className="mb-6 inline-flex items-center gap-2 rounded-full border bg-card/80 px-3.5 py-1.5 text-xs font-medium text-muted-foreground shadow-xs backdrop-blur">
							<span className="relative flex size-1.5">
								<span className="absolute inline-flex size-full animate-ping rounded-full bg-primary/60 motion-reduce:hidden dark:bg-chart-1/60" />
								<span className="relative size-1.5 rounded-full bg-primary dark:bg-chart-1" />
							</span>
							{badge}
						</span>
					)}
					<h2 className="text-balance text-4xl font-semibold leading-[1.04] tracking-[-0.03em] text-foreground sm:text-6xl">
						{line1}
						{line2 && (
							<>
								<br />
								<span className={gradientText}>{line2}</span>
							</>
						)}
					</h2>
					{text && (
						<p className="mx-auto mt-6 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
							{text}
						</p>
					)}
				</Reveal>
				{children}
			</div>
		</section>
	);
}

/* ---------- 1. facts strip ---------- */

export function FactsStrip() {
	const facts = [
		["24/7", "Answers while you're busy or closed"],
		["Chat + voice", "Clients book the way they prefer"],
		["1 dashboard", "See and cancel every booking"],
	];
	return (
		<section className="px-5 pt-10">
			<div className="mx-auto grid max-w-6xl divide-y rounded-3xl border bg-card/70 shadow-sm backdrop-blur sm:grid-cols-3 sm:divide-x sm:divide-y-0">
				{facts.map(([big, small], i) => (
					<Reveal key={big} delay={i * 120} className="px-8 py-8 text-center sm:text-left">
						<p className="text-3xl font-semibold tracking-tight">{big}</p>
						<p className="mt-1.5 text-sm text-muted-foreground">{small}</p>
					</Reveal>
				))}
			</div>
		</section>
	);
}

/* ---------- 2. services marquee ---------- */

export function ServiceMarquee() {
	const items = [
		"Haircut", "Color", "Balayage", "Beard trim", "Manicure", "Pedicure",
		"Facial", "Massage", "Blow dry", "Waxing", "Lashes", "Styling",
	];
	const row = [...items, ...items];
	return (
		<div className="relative mt-16 overflow-hidden py-4 mask-[linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
			<div className="gw-marquee flex w-max gap-3">
				{row.map((s, i) => (
					<span
						key={i}
						className="flex items-center gap-2 rounded-full border bg-card/70 px-5 py-2 text-sm text-muted-foreground shadow-xs transition-colors hover:border-primary/40 hover:text-foreground">
						<Scissors className={"size-3.5 " + icon} />
						{s}
					</span>
				))}
			</div>
		</div>
	);
}

/* ---------- 3. how it works ---------- */

export function HowItWorks() {
	const [ref, seen] = useInView<HTMLDivElement>();
	const steps = [
		{ icon: Scissors, title: "Add your salon", text: "Enter your services, prices, staff and opening hours. It takes a few minutes." },
		{ icon: Link2, title: "Share your link", text: "Put your receptionist on your website, Instagram bio or anywhere clients find you." },
		{ icon: CalendarCheck, title: "Watch bookings arrive", text: "Clients chat or call, pick a time and get a booking code. You see it in your dashboard." },
	];
	return (
		<Section
			id="how-it-works"
			line1="Live in three steps,"
			line2="no setup headache"
			text="No new software for your team to learn. Set it up once and let it run.">
			<div ref={ref} className="relative grid gap-5 md:grid-cols-3">
				{/* connector line draws itself in */}
				<div
					className={
						"pointer-events-none absolute left-[17%] right-[17%] top-14 hidden h-px origin-left bg-linear-to-r from-transparent via-primary/60 to-transparent transition-transform delay-300 duration-1000 ease-out motion-reduce:transition-none md:block dark:via-chart-1/50 " +
						(seen ? "scale-x-100" : "scale-x-0")
					}
				/>
				{steps.map((s, i) => (
					<Spot key={s.title} delay={i * 140} className="pt-9 text-center">
						<div className="relative mx-auto mb-7 flex size-16 items-center justify-center rounded-2xl bg-linear-to-br from-chart-2 to-primary shadow-lg shadow-primary/40">
							<s.icon className="size-7 text-primary-foreground" />
							<span className="absolute -right-2 -top-2 flex size-6 items-center justify-center rounded-full border bg-background text-xs font-semibold text-primary dark:text-chart-1">
								{i + 1}
							</span>
						</div>
						<h3 className="text-lg font-semibold tracking-tight text-foreground">{s.title}</h3>
						<p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
					</Spot>
				))}
			</div>
		</Section>
	);
}

/* ---------- 4. features ---------- */

// chat messages appear one after another once the card is on screen
function MiniChat() {
	const [ref, seen] = useInView<HTMLDivElement>();
	const step = (n: number) => ({
		className: seen ? "gw-rise" : "gw-hide",
		style: d(400 + n * 650),
	});
	return (
		<div ref={ref} className="mt-6 space-y-2 text-xs">
			<div {...step(0)}>
				<div className="ml-auto w-fit rounded-2xl rounded-br-sm bg-primary px-3 py-2 text-primary-foreground">
					Balayage on Friday?
				</div>
			</div>
			<div {...step(1)}>
				<div className="w-fit rounded-2xl rounded-bl-sm border bg-muted/70 px-3 py-2 text-foreground">
					Friday has 11:00, 1:30 and 4:15 free.
				</div>
			</div>
			<div {...step(2)} className={"flex gap-1.5 " + step(2).className}>
				{["11:00", "1:30", "4:15"].map((t, i) => (
					<span
						key={t}
						className={
							"rounded-full border px-3 py-1 " +
							(i === 1 ? "border-primary bg-primary text-primary-foreground" : "text-muted-foreground")
						}>
						{t}
					</span>
				))}
			</div>
			<div {...step(3)}>
				<div className="flex w-fit items-center gap-2 rounded-xl border border-primary/30 bg-primary/10 px-3 py-2 text-foreground">
					<Check className={"size-3.5 " + icon} /> Balayage · Fri 1:30 PM
				</div>
			</div>
		</div>
	);
}

function Wave() {
	return (
		<div className="mt-6 flex h-24 items-center justify-center gap-1">
			{Array.from({ length: 34 }).map((_, i) => (
				<span
					key={i}
					className="gw-wave w-1 rounded-full bg-linear-to-t from-primary to-chart-1"
					style={{ height: `${30 + ((i * 37) % 70)}%`, animationDelay: `${(i % 7) * 0.12}s` }}
				/>
			))}
		</div>
	);
}

export function Features() {
	return (
		<Section
			id="features"
			line1="Everything a front desk does,"
			line2="minus the phone tag"
			text="Built around how salons actually run: services, staff, time slots and walk-ins.">
			<div className="grid gap-5 md:grid-cols-6">
				<Spot className="md:col-span-3">
					<MessageSquare className={"size-6 " + icon} />
					<h3 className="mt-4 text-xl font-semibold tracking-tight text-foreground">Chat that actually books</h3>
					<p className="mt-1 text-sm text-muted-foreground">Clients ask about prices, pick a service and lock in a free slot.</p>
					<MiniChat />
				</Spot>

				<Spot delay={120} className="md:col-span-3">
					<Mic className={"size-6 " + icon} />
					<h3 className="mt-4 text-xl font-semibold tracking-tight text-foreground">Picks up the phone</h3>
					<p className="mt-1 text-sm text-muted-foreground">Calls get a natural voice that checks the calendar and confirms the time.</p>
					<Wave />
					<div className="mx-auto mt-2 flex w-fit items-center gap-2 rounded-full border bg-muted/70 px-4 py-1.5 text-xs text-muted-foreground">
						<Phone className={"size-3.5 " + icon} /> Call answered · booking confirmed
					</div>
				</Spot>

				<Spot className="md:col-span-2">
					<CalendarCheck className={"size-6 " + icon} />
					<h3 className="mt-4 text-lg font-semibold tracking-tight text-foreground">One dashboard</h3>
					<p className="mt-1 text-sm text-muted-foreground">See, move and cancel bookings in one list.</p>
					<ul className="mt-5 space-y-2 text-xs">
						{[["Haircut", "3:15 PM"], ["Color", "4:30 PM"], ["Beard trim", "5:45 PM"]].map(([n, t]) => (
							<li key={n} className="flex items-center justify-between rounded-xl border bg-muted/70 px-3 py-2">
								<span className="flex items-center gap-2 text-foreground">
									<span className="size-1.5 rounded-full bg-primary dark:bg-chart-1" />
									{n}
								</span>
								<span className="text-muted-foreground">{t}</span>
							</li>
						))}
					</ul>
				</Spot>

				<Spot delay={120} className="md:col-span-2">
					<Ticket className={"size-6 " + icon} />
					<h3 className="mt-4 text-lg font-semibold tracking-tight text-foreground">Booking codes</h3>
					<p className="mt-1 text-sm text-muted-foreground">Every client gets a code to change or cancel later.</p>
					<div className="gw-float gw-ring mt-5 rounded-2xl bg-primary/10 py-5 text-center">
						<p className="font-mono text-2xl font-semibold tracking-[0.3em] text-foreground">K7P2QX</p>
					</div>
				</Spot>

				<Spot delay={240} className="md:col-span-2">
					<UserRound className={"size-6 " + icon} />
					<h3 className="mt-4 text-lg font-semibold tracking-tight text-foreground">Knows your team</h3>
					<p className="mt-1 text-sm text-muted-foreground">Books the right person for each service and respects their hours.</p>
					<div className="mt-5 flex -space-x-2">
						{["bg-chart-1", "bg-chart-2", "bg-chart-4", "bg-chart-5"].map((c) => (
							<span
								key={c}
								className={`size-9 rounded-full border-2 border-card transition-transform duration-300 hover:-translate-y-1 ${c}`}
							/>
						))}
					</div>
				</Spot>
			</div>
		</Section>
	);
}

/* ---------- 5. before / after ---------- */

export function Comparison() {
	const without = [
		"Calls go to voicemail during appointments",
		"Late-night DMs wait until morning",
		"Bookings scattered across notes and messages",
		"Double bookings and forgotten changes",
	];
	const withG = [
		"Every call and chat gets answered",
		"Clients book at midnight without you",
		"All bookings in one dashboard",
		"Only open slots are offered",
	];
	return (
		<Section line1="Your front desk," line2="before and after">
			<div className="grid gap-5 md:grid-cols-2">
				<Reveal className="h-full">
					<div className="h-full rounded-3xl border bg-card/60 p-8">
						<p className="text-lg font-semibold text-muted-foreground">Without Glowna</p>
						<ul className="mt-6 space-y-4">
							{without.map((t) => (
								<li key={t} className="flex items-start gap-3 text-sm text-muted-foreground">
									<span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-muted">
										<X className="size-3" />
									</span>
									{t}
								</li>
							))}
						</ul>
					</div>
				</Reveal>
				<Reveal delay={150} className="h-full">
					<div className="gw-ring h-full rounded-3xl bg-linear-to-br from-primary/20 via-primary/8 to-transparent p-8 shadow-2xl shadow-primary/20">
						<p className="flex items-center gap-2 text-lg font-semibold text-foreground">
							<Sparkles className={"size-5 " + icon} /> With Glowna
						</p>
						<ul className="mt-6 space-y-4">
							{withG.map((t) => (
								<li key={t} className="flex items-start gap-3 text-sm text-foreground">
									<span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary">
										<Check className="size-3 text-primary-foreground" />
									</span>
									{t}
								</li>
							))}
						</ul>
					</div>
				</Reveal>
			</div>
		</Section>
	);
}

/* ---------- 6. built for ---------- */

export function BuiltFor() {
	const items = [
		["Salons", "Cuts, color and styling with several stylists and different service lengths."],
		["Barbershops", "Fast, repeat bookings and walk-in gaps filled without a phone call."],
		["Spas", "Longer treatments, buffers between clients and room-friendly scheduling."],
	];
	return (
		<Section line1="Made for" line2="appointment-based businesses">
			<div className="grid gap-5 md:grid-cols-3">
				{items.map(([t, desc], i) => (
					<Spot key={t} delay={i * 130} className="p-9">
						<h3 className="text-2xl font-semibold tracking-tight text-foreground">{t}</h3>
						<p className="mt-3 text-sm leading-relaxed text-muted-foreground">{desc}</p>
					</Spot>
				))}
			</div>
		</Section>
	);
}

/* ---------- 7. FAQ ---------- */

export function Faq() {
	const qa = [
		["Do my clients need an account?", "No. They chat or call, choose a time and receive a booking code."],
		["Can clients cancel or change a booking?", "Yes. They use their booking code, and you can also manage everything from your dashboard."],
		["What if the receptionist can't answer something?", "It tells the client to contact the salon directly, so nobody gets a wrong answer."],
		["Does it work outside opening hours?", "Yes. It's available around the clock and only offers times you have open."],
	];
	return (
		<Section id="faq" line1="Questions," line2="answered">
			<div className="mx-auto max-w-3xl space-y-3">
				{qa.map(([q, a], i) => (
					<Reveal key={q} delay={i * 90}>
						<details className="group rounded-2xl border bg-card/70 px-6 py-5 shadow-xs transition-colors open:border-primary/40 open:bg-primary/5">
							<summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left font-medium text-foreground">
								{q}
								<ChevronDown className="gw-chev size-5 shrink-0 text-muted-foreground transition-transform duration-300" />
							</summary>
							<p className="mt-3 text-sm leading-relaxed text-muted-foreground">{a}</p>
						</details>
					</Reveal>
				))}
			</div>
		</Section>
	);
}

/* ---------- 8. final CTA (brand block, same look in both themes) ---------- */

export function FinalCta() {
	return (
		<section className="px-5 pb-24">
			<Reveal>
				<div className="relative mx-auto max-w-6xl overflow-hidden rounded-[2.5rem] border border-white/15 bg-linear-to-br from-chart-3 via-chart-5 to-[oklch(0.2_0.08_265)] px-6 py-24 text-center shadow-2xl shadow-primary/30">
					<div className="gw-dots pointer-events-none absolute inset-0 opacity-70 [--gw-dot:rgb(255_255_255/.2)]" />
					<div className="gw-float pointer-events-none absolute -top-28 left-1/2 size-112 -translate-x-1/2 rounded-full bg-chart-1/30 blur-3xl" />
					<Sparkles className="gw-float relative mx-auto size-7 text-chart-1" />
					<h2 className="relative mx-auto mt-5 max-w-3xl text-balance text-4xl font-semibold leading-[1.04] tracking-[-0.03em] text-white sm:text-6xl">
						Give your salon a receptionist that never clocks out
					</h2>
					<p className="relative mx-auto mt-5 max-w-lg text-white/75">
						Create your salon, share the link and let bookings come in.
					</p>
					<div className="relative mt-10 flex flex-wrap items-center justify-center gap-3">
						<Link
							to="/sign-up/$"
							className="gw-sheen rounded-full bg-white px-8 py-3.5 text-sm font-semibold text-chart-5 shadow-lg shadow-black/30 transition-transform hover:scale-105">
							Create your salon
						</Link>
						<a
							href="#how-it-works"
							className="rounded-full border border-white/30 px-8 py-3.5 text-sm font-medium text-white transition-colors hover:bg-white/10">
							See how it works
						</a>
					</div>
				</div>
			</Reveal>
		</section>
	);
}

/* ---------- compose: put this under your hero (your own footer goes after) ---------- */

export function HomeSections() {
	return (
		<div className="gw bg-background text-foreground">
			<style>{CSS}</style>
			<FactsStrip />
			<ServiceMarquee />
			<HowItWorks />
			<Features />
			<Comparison />
			<BuiltFor />
			<Faq />
			<FinalCta />
		</div>
	);
}