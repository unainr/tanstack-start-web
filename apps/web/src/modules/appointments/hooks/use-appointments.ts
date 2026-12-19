import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { client } from "@/lib/hono";
import type { InferResponseType } from "hono/client";

export type AppointmentRange = "upcoming" | "past" | "cancelled";

export function useAppointments(salonId: string, range: AppointmentRange) {
	return useQuery({
		queryKey: ["appointments", salonId, range],
		queryFn: async () => {
			const res = await client.api.appointments.$get({ query: { salonId, range } });
			if (!res.ok) throw new Error("Failed to fetch appointments");
			return res.json();
		},
		enabled: !!salonId,
	});
}

type CancelResponseType = InferResponseType<(typeof client.api.appointments)[":id"]["cancel"]["$patch"], 200>;

export function useCancelAppointment(id: string) {
	const queryClient = useQueryClient();

	return useMutation<CancelResponseType, Error>({
		mutationFn: async () => {
			const res = await client.api.appointments[":id"].cancel.$patch({ param: { id } });
			if (!res.ok) {
				const body = (await res.json().catch(() => null)) as { error?: string } | null;
				throw new Error(body?.error ?? "Failed to cancel appointment");
			}
			return res.json();
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["appointments"] });
		},
	});
}