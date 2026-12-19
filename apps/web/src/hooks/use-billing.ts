import { useMutation, useQuery } from "@tanstack/react-query";
import { client } from "@/lib/hono";

async function errorMessage(res: { json(): Promise<unknown> }, fallback: string) {
	const body = (await res.json().catch(() => null)) as { error?: string } | null;
	return body?.error ?? fallback;
}

const MAX_ATTEMPTS = 20; // 20 x 3s = 60 seconds

// polling = true right after returning from checkout, until the plan shows up
export function useBillingStatus(polling = false) {
	return useQuery({
		queryKey: ["billing-status"],
		queryFn: async () => {
			const res = await client.api.billing.status.$get();
			if (!res.ok) throw new Error(await errorMessage(res, "Failed to check your plan"));
			return res.json();
		},
		retry: false,
		staleTime: 0,
		refetchInterval: (query) => {
			if (!polling || query.state.data?.pro) return false;
			// count failed checks too, so polling always ends
			const attempts = query.state.dataUpdateCount + query.state.errorUpdateCount;
			return attempts < MAX_ATTEMPTS ? 3000 : false;
		},
	});
}

export const useStartCheckout = () =>
	useMutation<{ url: string }, Error, { salonId: string }>({
		mutationFn: async (json) => {
			const res = await client.api.billing.checkout.$post({ json });
			if (!res.ok) throw new Error(await errorMessage(res, "Failed to start checkout"));
			return res.json();
		},
		onSuccess: ({ url }) => {
			window.location.href = url; // off to Polar's hosted checkout
		},
	});