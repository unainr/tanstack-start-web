import { Link } from "@tanstack/react-router";
import {
	ArrowRight,
	CheckCircle2,
	Circle,
	Copy,
	ExternalLink,
	Globe,
	Loader2,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import {
	usePublishSalon,
	useSalonReadiness,
} from "../../hooks/use-salon-settings";

type PublishCardProps = {
	salon: { id: string; slug: string; isPublished: boolean };
};

export function PublishCard({ salon }: PublishCardProps) {
	const { data: ready } = useSalonReadiness(salon.id);
	const publish = usePublishSalon(salon.id);

	const items = [
		{
			done: ready?.hasService,
			label: "Add at least one service",
			to: "/salons/services" as const,
		},
		{
			done: ready?.hasStaff,
			label: "Add at least one staff member",
			to: "/salons/staff" as const,
		},
		{
			done: ready?.hasSlots,
			label: "Set your booking time slots",
			to: "/salons/slots" as const,
		},
	];
	const completedCount = items.filter((i) => i.done).length;
	const progress = Math.round((completedCount / items.length) * 100);
	const allDone = completedCount === items.length;
	const publicUrl = `${window.location.origin}/${salon.slug}`;

	const toggle = (isPublished: boolean) =>
		publish.mutate(
			{ isPublished },
			{
				onSuccess: () =>
					toast.success(
						isPublished ? "Your salon is live" : "Your salon is offline",
					),
				onError: (error) => toast.error(error.message),
			},
		);

	const copyUrl = async () => {
		await navigator.clipboard.writeText(publicUrl);
		toast.success("Link copied");
	};

	return (
		<Card className="w-full gap-0 overflow-hidden p-0">
			<CardHeader className="border-b bg-linear-to-b from-muted/50 to-transparent px-6 py-5">
				<div className="flex items-center justify-between gap-2">
					<CardTitle className="flex items-center gap-2 text-lg">
						<Globe className="size-4 text-muted-foreground" />
						Publish page
					</CardTitle>
					<Badge variant="outline" className="gap-1.5">
						<span
							className={cn(
								"size-1.5 rounded-full",
								salon.isPublished ? "bg-emerald-500" : "bg-amber-500",
							)}
						/>
						{salon.isPublished ? "Live" : "Draft"}
					</Badge>
				</div>
				<CardDescription>
					Customers can only open your booking page once it's published.
				</CardDescription>
			</CardHeader>

			<CardContent className="space-y-5 px-6 py-6">
				<div className="space-y-2">
					<div className="flex items-center justify-between text-xs">
						<span className="font-medium text-muted-foreground">
							Launch checklist
						</span>
						<span className="font-medium tabular-nums">
							{completedCount}/{items.length} done
						</span>
					</div>
					<Progress value={progress} className="h-1.5" />
				</div>

				<ul className="space-y-2.5">
					{items.map((item) => (
						<li
							key={item.label}
							className={cn(
								"flex items-center justify-between gap-2 rounded-xl border p-3 text-sm",
								item.done ? "bg-emerald-500/5" : "bg-muted/20",
							)}
						>
							<div className="flex min-w-0 items-center gap-2.5">
								{item.done ? (
									<CheckCircle2 className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
								) : (
									<Circle className="size-4 shrink-0 text-muted-foreground" />
								)}
								<span
									className={cn(
										"truncate",
										item.done && "text-muted-foreground line-through",
									)}
								>
									{item.label}
								</span>
							</div>
							{!item.done && (
								<Link
									to={item.to}
									search={{ salonId: salon.id }}
									className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-primary hover:underline"
								>
									Fix <ArrowRight className="size-3" />
								</Link>
							)}
						</li>
					))}
				</ul>

				{salon.isPublished && (
					<div className="flex items-center gap-2 rounded-xl border bg-muted/40 p-2.5 pl-3">
						<span className="min-w-0 flex-1 truncate font-mono text-xs">
							{publicUrl}
						</span>
						<Button
							type="button"
							size="icon-sm"
							variant="outline"
							onClick={copyUrl}
							title="Copy link"
						>
							<Copy className="size-3.5" />
							<span className="sr-only">Copy link</span>
						</Button>
						<Button
							asChild
							size="icon-sm"
							variant="outline"
							title="Open live page"
						>
							<a href={`/${salon.slug}`} target="_blank" rel="noreferrer">
								<ExternalLink className="size-3.5" />
								<span className="sr-only">Open live page</span>
							</a>
						</Button>
					</div>
				)}
			</CardContent>

			<CardFooter className="border-t bg-muted/40 px-6 py-4">
				{salon.isPublished ? (
					<Button
						variant="outline"
						className="w-full"
						onClick={() => toggle(false)}
						disabled={publish.isPending}
					>
						{publish.isPending && <Loader2 className="size-4 animate-spin" />}
						Take offline
					</Button>
				) : (
					<Button
						className="w-full"
						onClick={() => toggle(true)}
						disabled={!allDone || publish.isPending}
					>
						{publish.isPending && <Loader2 className="size-4 animate-spin" />}
						{publish.isPending ? "Publishing..." : "Publish salon"}
					</Button>
				)}
			</CardFooter>
		</Card>
	);
}
