import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { client } from "@/lib/hono";
import type { InferResponseType } from "hono/client";

export type AppointmentRange = "upcoming" | "past" | "cancelled";


async function errorMessage(res: { json(): Promise<unknown> }, fallback: string) {
	const body = (await res.json().catch(() => null)) as { error?: string } | null;
	return body?.error ?? fallback;
}

// free times to move an appointment to on a given date
export function useAppointmentSlots(id: string, date: string) {
	return useQuery({
		queryKey: ["appointment-slots", id, date],
		queryFn: async () => {
			const res = await client.api.appointments[":id"].slots.$get({
				param: { id },
				query: { date },
			});
			if (!res.ok) throw new Error(await errorMessage(res, "Failed to load times"));
			return res.json();
		},
		enabled: !!id && !!date,
	});
}

type RescheduleResponseType = InferResponseType<
	(typeof client.api.appointments)[":id"]["reschedule"]["$patch"],
	200
>;

export function useRescheduleAppointment(id: string) {
	const queryClient = useQueryClient();

	return useMutation<RescheduleResponseType, Error, { start: string }>({
		mutationFn: async (json) => {
			const res = await client.api.appointments[":id"].reschedule.$patch({ param: { id }, json });
			if (!res.ok) throw new Error(await errorMessage(res, "Failed to reschedule"));
			return res.json();
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["appointments"] });
			queryClient.invalidateQueries({ queryKey: ["appointment-slots"] });
		},
	});
}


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