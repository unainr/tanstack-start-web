import { Link } from "@tanstack/react-router";
import Logo from "./logo";


/*
  Uses only your theme tokens, so it follows light and dark mode.
  Update the link lists below to match your real routes.
*/

const product = [
	
	{ label: "Features", href: "/#features" },
	{ label: "How it works", href: "/#how-it-works" },
	{ label: "FAQ", href: "/#faq" },
];

export function Footer() {
	return (
		<footer className="relative overflow-hidden border-t bg-background">
			{/* soft glow + top hairline */}
			<div className="pointer-events-none absolute left-1/2 top-0 h-px w-2/3 -translate-x-1/2 bg-linear-to-r from-transparent via-primary/60 to-transparent dark:via-chart-1/60" />
			<div className="pointer-events-none absolute -top-40 left-1/2 h-72 w-160 max-w-full -translate-x-1/2 rounded-full bg-primary/10 blur-[120px] dark:bg-primary/30" />

			<div className="relative mx-auto max-w-6xl px-5 pt-16">
				<div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr]">
					{/* brand */}
					<div>
						<Logo />
						<p className="mt-5 max-w-xs text-sm leading-relaxed text-muted-foreground">
							An AI receptionist that books appointments by chat or voice, so
							your team can focus on clients, not the phone.
						</p>
					</div>

					{/* product */}
					<nav aria-label="Product">
						<p className="text-sm font-semibold text-foreground">Product</p>
						<ul className="mt-4 space-y-3">
							{product.map((l) => (
								<li key={l.label}>
									<a
										href={l.href}
										className="text-sm text-muted-foreground transition-colors hover:text-foreground">
										{l.label}
									</a>
								</li>
							))}
						</ul>
					</nav>

					{/* company */}
					<nav aria-label="Company">
						<p className="text-sm font-semibold text-foreground">Company</p>
						<ul className="mt-4 space-y-3">
							<li>
								<Link
									to="/"
									className="text-sm text-muted-foreground transition-colors hover:text-foreground">
									Home
								</Link>
							</li>
							<li>
								<Link
									to="/about"
									className="text-sm text-muted-foreground transition-colors hover:text-foreground">
									About
								</Link>
							</li>
						</ul>
					</nav>
				</div>

				{/* bottom row */}
				<div className="mt-14 flex flex-col items-center justify-between gap-3 border-t py-6 text-sm text-muted-foreground sm:flex-row">
					<p>© {new Date().getFullYear()} Glowna. All rights reserved.</p>
					<p>Book · Beauty · Relax</p>
				</div>
			</div>

			{/* oversized faded wordmark */}
			<p
				aria-hidden
				className="pointer-events-none mb-[-0.18em] select-none text-center text-[clamp(5rem,22vw,18rem)] font-semibold leading-none tracking-tighter bg-linear-to-b from-foreground/12 to-transparent bg-clip-text text-transparent">
				Glowna
			</p>
		</footer>
	);
}

export default Footer;