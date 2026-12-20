import { Pencil } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useUpdateStaff } from "../../hooks/use-staff";
import { DeleteStaffButton } from "./delete-staff";
import { StaffDialog } from "./staff-dialog";

type StaffCardProps = {
	salonId: string;
	member: {
		id: string;
		name: string;
		image: string | null;
		imageFileId: string | null;
		specialty: string | null;
		isActive: boolean;
	};
};

export function StaffCard({ salonId, member }: StaffCardProps) {
	const update = useUpdateStaff(member.id);

	const toggleActive = () =>
		update.mutate(
			{ isActive: !member.isActive },
			{
				onSuccess: () =>
					toast.success(member.isActive ? "Deactivated" : "Activated"),
				onError: (error) => toast.error(error.message),
			},
		);

	return (
		<Card className="flex flex-col gap-0 overflow-hidden p-0 transition-all hover:border-primary/25 hover:shadow-sm">
			<CardHeader className="flex flex-row items-center gap-4 px-5 py-5">
				{member.image ? (
					<img
						src={member.image}
						alt={member.name}
						className="size-14 shrink-0 rounded-full border object-cover ring-2 ring-background shadow-2xs"
					/>
				) : (
					<div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary/10 text-lg font-semibold text-primary ring-1 ring-primary/15">
						{member.name[0]?.toUpperCase()}
					</div>
				)}
				<div className="min-w-0 flex-1 space-y-1">
					<div className="flex items-center justify-between gap-2">
						<CardTitle className="truncate text-base">{member.name}</CardTitle>
						<Badge variant="outline" className="shrink-0 gap-1.5">
							<span
								className={cn(
									"size-1.5 rounded-full",
									member.isActive ? "bg-emerald-500" : "bg-muted-foreground/50",
								)}
							/>
							{member.isActive ? "Active" : "Inactive"}
						</Badge>
					</div>
					<CardDescription className="truncate text-sm">
						{member.specialty ?? "No specialty added"}
					</CardDescription>
				</div>
			</CardHeader>

			<CardFooter className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t bg-muted/30 px-4 py-3">
				<div className="flex items-center gap-1.5">
					<StaffDialog
						salonId={salonId}
						staffId={member.id}
						defaultValues={{
							name: member.name,
							image: member.image,
							imageFileId: member.imageFileId,
							specialty: member.specialty ?? "",
							isActive: member.isActive,
						}}
					>
						<Button size="sm">
							<Pencil className="size-3.5" /> Edit
						</Button>
					</StaffDialog>

					<Button
						size="sm"
						variant="outline"
						onClick={toggleActive}
						disabled={update.isPending}
					>
						{member.isActive ? "Deactivate" : "Activate"}
					</Button>
				</div>

				<DeleteStaffButton id={member.id} name={member.name} />
			</CardFooter>
		</Card>
	);
}
