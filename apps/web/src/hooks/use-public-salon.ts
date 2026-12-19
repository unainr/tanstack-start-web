import { useQuery } from "@tanstack/react-query";
import { client } from "@/lib/hono";

export function usePublicSalon(slug: string) {
	return useQuery({
		queryKey: ["public-salon", slug],
		queryFn: async () => {
			const res = await client.api.public.salons[":slug"].$get({ param: { slug } });
			if (!res.ok) throw new Error(res.status === 404 ? "Salon not found" : "Failed to load salon");
			return res.json();
		},
		enabled: !!slug,
		retry: false, // a 404 should show immediately
	});
}