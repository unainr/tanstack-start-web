import {
	ArrowUpRight,
	Bot,
	ExternalLink,
	Globe,
	MapPin,
	MessageSquare,
	Mic,
	Pencil,
	type LucideIcon,
} from "lucide-react";
import { Link } from "@tanstack/react-router";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { DeleteSalonButton } from "./delete-salons";

type SalonCardProps = {
	salon: {
		id: string;
		name: string;
		slug: string;
		logo: string | null;
		address: string | null;
		agentMode: "chat" | "voice" | "disabled";
		isPublished: boolean;
	};
};

const AGENT_MODE: Record<
	SalonCardProps["salon"]["agentMode"],
	{ label: string; icon: LucideIcon; className: string }
> = {
	chat: {
		label: "Chat AI",
		icon: MessageSquare,
		className: "border-primary/25 bg-primary/10 text-primary",
	},
	voice: {
		label: "Voice AI",
		icon: Mic,
		className: "border-violet-500/25 bg-violet-500/10 text-violet-600 dark:text-violet-400",
	},
	disabled: {
		label: "AI off",
		icon: Bot,
		className: "border-border bg-muted/60 text-muted-foreground",
	},
};

export function SalonCard({ salon }: SalonCardProps) {
	const agent = AGENT_MODE[salon.agentMode];
	const AgentIcon = agent.icon;

	return (
		<Card className="group relative flex flex-col gap-0 overflow-hidden p-0 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md">
			{/* subtle top status bar */}
			<div
				className={cn(
					"h-1 w-full bg-linear-to-r",
					salon.isPublished
						? "from-emerald-500/70 via-primary/40 to-transparent"
						: "from-amber-500/60 via-muted-foreground/20 to-transparent",
				)}
			/>

			<CardHeader className="flex flex-row items-start gap-4 px-5 pt-5 pb-4">
				{salon.logo ? (
					<img
						src={salon.logo}
						alt={salon.name}
						className="size-14 shrink-0 rounded-xl border bg-background object-cover shadow-2xs"
					/>
				) : (
					<div className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-lg font-semibold text-primary ring-1 ring-primary/15">
						{salon.name[0]?.toUpperCase()}
					</div>
				)}

				<div className="min-w-0 flex-1 space-y-1">
					<h3 className="truncate text-base font-semibold leading-tight tracking-tight">
						{salon.name}
					</h3>
					<p className="flex items-center gap-1.5 text-sm text-muted-foreground">
						<MapPin className="size-3.5 shrink-0" />
						<span className="truncate">
							{salon.address || "No address added"}
						</span>
					</p>
					<p className="flex items-center gap-1.5 text-xs text-muted-foreground/80">
						<Globe className="size-3 shrink-0" />
						<span className="truncate font-mono">/{salon.slug}</span>
					</p>
				</div>
			</CardHeader>

			<CardContent className="mt-auto flex flex-wrap items-center gap-2 px-5 pb-4">
				<Badge variant="outline" className="gap-1.5 pr-2.5">
					<span
						className={cn(
							"size-1.5 rounded-full",
							salon.isPublished
								? "bg-emerald-500 shadow-[0_0_0_3px] shadow-emerald-500/20"
								: "bg-amber-500 shadow-[0_0_0_3px] shadow-amber-500/20",
						)}
					/>
					{salon.isPublished ? "Published" : "Draft"}
				</Badge>
				<Badge variant="outline" className={cn("gap-1.5", agent.className)}>
					<AgentIcon className="size-3" />
					{agent.label}
				</Badge>
			</CardContent>

			<CardFooter className="flex items-center justify-between gap-2 border-t bg-muted/30 px-4 py-3">
				<div className="flex items-center gap-1.5">
					<Button asChild size="sm">
						<Link to="/salons/appointments" search={{ salonId: salon.id }}>
							Manage
							<ArrowUpRight className="size-3.5" />
						</Link>
					</Button>
					<Button asChild size="sm" variant="outline" title="Edit salon settings">
						<Link to="/salons/$salonsId" params={{ salonsId: salon.id }}>
							<Pencil className="size-3.5" />
							<span className="sr-only sm:not-sr-only">Edit</span>
						</Link>
					</Button>
				</div>

				<div className="flex items-center gap-1.5">
					{salon.isPublished && (
						<Button
							asChild
							size="icon-sm"
							variant="ghost"
							title="Open public booking page"
						>
							<a href={`/${salon.slug}`} target="_blank" rel="noreferrer">
								<ExternalLink className="size-4" />
								<span className="sr-only">View booking page</span>
							</a>
						</Button>
					)}
					<DeleteSalonButton id={salon.id} name={salon.name} />
				</div>
			</CardFooter>
		</Card>
	);
}
