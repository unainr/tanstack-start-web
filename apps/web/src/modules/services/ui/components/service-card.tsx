import { Clock, Pencil } from "lucide-react";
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
import { formatDuration, formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useUpdateService } from "../../hooks/use-services";
import { DeleteServiceButton } from "./delete-service";
import { ServiceDialog } from "./service-dialog";

type ServiceCardProps = {
	salonId: string;
	currency: string;
	service: {
		id: string;
		name: string;
		description: string | null;
		priceMinor: number;
		durationMin: number;
		isActive: boolean;
	};
};

export function ServiceCard({ salonId, currency, service }: ServiceCardProps) {
	const update = useUpdateService(service.id);

	const toggleActive = () =>
		update.mutate(
			{ isActive: !service.isActive },
			{
				onSuccess: () =>
					toast.success(service.isActive ? "Deactivated" : "Activated"),
				onError: (error) => toast.error(error.message),
			},
		);

	return (
		<Card className="flex flex-col gap-0 overflow-hidden p-0 transition-all hover:border-primary/25 hover:shadow-sm">
			<CardHeader className="px-5 pt-5 pb-3">
				<div className="flex items-start justify-between gap-2">
					<CardTitle className="truncate text-base">{service.name}</CardTitle>
					<Badge variant="outline" className="shrink-0 gap-1.5">
						<span
							className={cn(
								"size-1.5 rounded-full",
								service.isActive ? "bg-emerald-500" : "bg-muted-foreground/50",
							)}
						/>
						{service.isActive ? "Active" : "Inactive"}
					</Badge>
				</div>
				<CardDescription className="line-clamp-2 min-h-10 text-sm">
					{service.description ?? "No description added"}
				</CardDescription>
			</CardHeader>

			<CardContent className="mt-auto flex items-center justify-between gap-2 px-5 pb-4">
				<span className="text-xl font-semibold tracking-tight tabular-nums">
					{formatPrice(service.priceMinor, currency)}
				</span>
				<Badge variant="secondary" className="gap-1">
					<Clock className="size-3" /> {formatDuration(service.durationMin)}
				</Badge>
			</CardContent>

			<CardFooter className="flex flex-wrap items-center justify-between gap-2 border-t bg-muted/30 px-4 py-3">
				<div className="flex items-center gap-1.5">
					<ServiceDialog
						salonId={salonId}
						currency={currency}
						serviceId={service.id}
						defaultValues={{
							name: service.name,
							description: service.description ?? "",
							price: String(service.priceMinor / 100), // 150000 -> "1500"
							durationMin: String(service.durationMin),
							isActive: service.isActive,
						}}
					>
						<Button size="sm">
							<Pencil className="size-3.5" /> Edit
						</Button>
					</ServiceDialog>

					<Button
						size="sm"
						variant="outline"
						onClick={toggleActive}
						disabled={update.isPending}
					>
						{service.isActive ? "Deactivate" : "Activate"}
					</Button>
				</div>

				<DeleteServiceButton id={service.id} name={service.name} />
			</CardFooter>
		</Card>
	);
}
