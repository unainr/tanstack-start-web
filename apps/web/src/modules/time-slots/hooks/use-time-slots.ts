import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { client } from "@/lib/hono";
import type { InferRequestType, InferResponseType } from "hono/client";

async function errorMessage(res: { json(): Promise<unknown> }, fallback: string) {
	const body = (await res.json().catch(() => null)) as { error?: string } | null;
	return body?.error ?? fallback;
}

// get weekly schedule
export function useTimeSlots(salonId: string) {
	return useQuery({
		queryKey: ["time-slots", salonId],
		queryFn: async () => {
			const res = await client.api["time-slots"].$get({ query: { salonId } });
			if (!res.ok) throw new Error(await errorMessage(res, "Failed to fetch time slots"));
			return res.json();
		},
		enabled: !!salonId,
	});
}

// save weekly schedule
type SaveResponseType = InferResponseType<(typeof client.api)["time-slots"]["$put"], 200>;
type SaveRequestType = InferRequestType<(typeof client.api)["time-slots"]["$put"]>["json"];

export const useSaveTimeSlots = () => {
	const queryClient = useQueryClient();

	return useMutation<SaveResponseType, Error, SaveRequestType>({
		mutationFn: async (json) => {
			const res = await client.api["time-slots"].$put({ json });
			if (!res.ok) throw new Error(await errorMessage(res, "Failed to save time slots"));
			return await res.json();
		},
		onSuccess: (_data, vars) => {
			queryClient.invalidateQueries({ queryKey: ["time-slots", vars.salonId] });
		},
	});
};