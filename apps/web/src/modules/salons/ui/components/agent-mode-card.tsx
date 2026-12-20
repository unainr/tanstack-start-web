import { useEffect, useRef, useState } from "react";
import {
	BotOff,
	CheckCircle2,
	Loader2,
	MessageSquare,
	Mic,
	Sparkles,
	type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useBillingStatus, useStartCheckout } from "#/hooks/use-billing";
import { cn } from "@/lib/utils";
import { useUpdateAgentMode } from "../../hooks/use-salon-settings";

type AgentMode = "chat" | "voice" | "disabled";

const MODES: {
	value: AgentMode;
	title: string;
	description: string;
	icon: LucideIcon;
}[] = [
	{
		value: "chat",
		title: "Chat agent",
		description:
			"Customers type to the AI receptionist on your booking page.",
		icon: MessageSquare,
	},
	{
		value: "voice",
		title: "Voice agent",
		description:
			"Customers talk to the AI receptionist directly from your booking page.",
		icon: Mic,
	},
	{
		value: "disabled",
		title: "Disabled",
		description:
			"No AI receptionist. Your page shows your contact details instead.",
		icon: BotOff,
	},
];

type Props = { salonId: string; agentMode: AgentMode; confirming?: boolean };

export function AgentModeCard({
	salonId,
	agentMode,
	confirming = false,
}: Props) {
	const { mutate, isPending } = useUpdateAgentMode(salonId);
	const { data: billing, refetch, isFetching } = useBillingStatus(confirming);
	const checkout = useStartCheckout();

	const canUseVoice = Boolean(billing?.pro);

	// stop waiting after 60 seconds so the spinner can never run forever
	const [timedOut, setTimedOut] = useState(false);
	useEffect(() => {
		if (!confirming || canUseVoice || timedOut) return;
		const t = setTimeout(() => setTimedOut(true), 60_000);
		return () => clearTimeout(t);
	}, [confirming, canUseVoice, timedOut]);

	// show a success message once, right after the payment is confirmed
	const [justUpgraded, setJustUpgraded] = useState(false);
	const toasted = useRef(false);
	useEffect(() => {
		if (confirming && canUseVoice && !toasted.current) {
			toasted.current = true;
			setJustUpgraded(true);
			toast.success("Payment confirmed. Welcome to Pro!");
		}
	}, [confirming, canUseVoice]);

	const waitingForPayment = confirming && !canUseVoice && !timedOut;
	const paymentNotConfirmed = confirming && !canUseVoice && timedOut;

	return (
		<Card className="w-full gap-0 overflow-hidden p-0">
			<CardHeader className="border-b bg-linear-to-b from-muted/50 to-transparent px-6 py-5">
				<div className="flex items-center justify-between gap-2">
					<div className="space-y-1">
						<CardTitle className="flex items-center gap-2 text-lg">
							Receptionist mode
							{canUseVoice && <Badge>Pro</Badge>}
						</CardTitle>
						<CardDescription>
							Choose one. Chat and voice can't run at the same time.
						</CardDescription>
					</div>
				</div>
			</CardHeader>

			<CardContent className="space-y-4 px-6 py-6">
				{canUseVoice && (
					<div className="flex items-start gap-3 rounded-xl border border-emerald-600/25 bg-emerald-600/10 p-4">
						<CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
						<div>
							<p className="text-sm font-medium">
								{justUpgraded
									? "Payment successful. Pro is now active."
									: "Pro is active."}
							</p>
							<p className="text-xs text-muted-foreground">
								Voice agent is unlocked. Select it below to turn it on for your
								booking page.
							</p>
						</div>
					</div>
				)}

				<RadioGroup
					value={agentMode}
					disabled={isPending}
					onValueChange={(value) =>
						mutate(
							{ agentMode: value as AgentMode },
							{
								onSuccess: () => toast.success("Receptionist updated"),
								onError: (error) => toast.error(error.message),
							},
						)
					}
					className="space-y-3"
				>
					{MODES.map((mode) => {
						const locked =
							mode.value === "voice" && !canUseVoice && agentMode !== "voice";
						const selected = agentMode === mode.value;
						const Icon = mode.icon;
						return (
							<Label
								key={mode.value}
								htmlFor={`mode-${mode.value}`}
								className={cn(
									"flex items-start gap-3.5 rounded-xl border p-4 transition-colors",
									selected
										? "border-primary bg-primary/5"
										: "hover:bg-muted/40",
									locked ? "cursor-not-allowed opacity-60" : "cursor-pointer",
								)}
							>
								<RadioGroupItem
									id={`mode-${mode.value}`}
									value={mode.value}
									disabled={locked}
									className="mt-1"
								/>
								<div
									className={cn(
										"flex size-9 shrink-0 items-center justify-center rounded-lg",
										selected
											? "bg-primary text-primary-foreground"
											: "bg-muted text-muted-foreground",
									)}
								>
									<Icon className="size-4" />
								</div>
								<div className="min-w-0 flex-1 space-y-1">
									<p className="flex items-center gap-2 text-sm font-semibold">
										{mode.title}
										{mode.value === "voice" && !canUseVoice && (
											<Badge variant="secondary">Pro</Badge>
										)}
									</p>
									<p className="text-xs font-normal leading-relaxed text-muted-foreground">
										{mode.description}
									</p>
								</div>
							</Label>
						);
					})}
				</RadioGroup>

				{waitingForPayment && (
					<p className="flex items-center gap-2 rounded-lg border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
						<Loader2 className="size-4 animate-spin" /> Confirming your
						payment...
					</p>
				)}

				{paymentNotConfirmed && (
					<div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 text-sm">
						<p>We couldn't confirm your payment yet.</p>
						<Button
							variant="outline"
							size="sm"
							disabled={isFetching}
							onClick={() => {
								setTimedOut(false);
								refetch();
							}}
						>
							{isFetching ? "Checking..." : "Check again"}
						</Button>
					</div>
				)}

				{!canUseVoice && !waitingForPayment && !paymentNotConfirmed && (
					<div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-primary/20 bg-linear-to-r from-primary/10 via-primary/5 to-transparent p-4">
						<div className="flex items-start gap-3">
							<div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-2xs">
								<Sparkles className="size-4" />
							</div>
							<div>
								<p className="text-sm font-semibold">Unlock voice with Pro</p>
								<p className="text-xs text-muted-foreground">
									$25 / month, includes 40 voice calls.
								</p>
							</div>
						</div>
						<Button
							onClick={() =>
								checkout.mutate(
									{ salonId },
									{ onError: (e) => toast.error(e.message) },
								)
							}
							disabled={checkout.isPending}
						>
							{checkout.isPending ? "Opening checkout..." : "Upgrade to Pro"}
						</Button>
					</div>
				)}
			</CardContent>
		</Card>
	);
}
