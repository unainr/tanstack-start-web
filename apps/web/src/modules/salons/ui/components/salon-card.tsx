// components/salon-card.tsx

import { Pencil } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardFooter,
	CardHeader,
	CardTitle,
	CardDescription,
} from "@/components/ui/card";
import { Link } from "@tanstack/react-router";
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

export function SalonCard({ salon }: SalonCardProps) {
	
	return (
		<Card>
			<CardHeader className="flex flex-row items-center gap-4">
				{salon.logo ? (
					<img
						src={salon.logo}
						alt={salon.name}
						className="size-14 rounded-lg border object-cover"
					/>
				) : (
					<div className="flex size-14 items-center justify-center rounded-lg border bg-muted text-lg font-semibold">
						{salon.name[0]?.toUpperCase()}
					</div>
				)}
				<div className="min-w-0">
					<CardTitle className="truncate">{salon.name}</CardTitle>
					<CardDescription className="truncate">
						{salon.address ?? "No address added"}
					</CardDescription>
				</div>
			</CardHeader>

			<CardContent className="flex flex-wrap gap-2">
				<Badge variant={salon.isPublished ? "default" : "secondary"}>
					{salon.isPublished ? "Published" : "Draft"}
				</Badge>
				<Badge variant="outline" className="capitalize">
					AI: {salon.agentMode}
				</Badge>
			</CardContent>

			<CardFooter className="flex gap-2">
				<Button asChild size="sm">
					<Link to="/salons/$salonsId" params={{ salonsId: salon.id }}>
						<Pencil className="mr-2 size-4" /> Edit
					</Link>
				</Button>
				{salon.isPublished && (
					<Button asChild size="sm" variant="outline">
						{/* <Link to={`/${salon.slug}`} target="_blank">
              <ExternalLink className="mr-2 size-4" /> View page
            </Link> */}
					</Button>
				)}
				<DeleteSalonButton id={salon.id} name={salon.name} />
			</CardFooter>
		</Card>
	);
}
