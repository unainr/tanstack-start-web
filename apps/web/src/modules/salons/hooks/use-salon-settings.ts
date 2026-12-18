import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { client } from "@/lib/hono";
import type { InferRequestType, InferResponseType } from "hono/client";

async function errorMessage(res: { json(): Promise<unknown> }, fallback: string) {
	const body = (await res.json().catch(() => null)) as { error?: string } | null;
	return body?.error ?? fallback;
}

// setup checklist
export function useSalonReadiness(id: string) {
	return useQuery({
		queryKey: ["salons", id, "readiness"],
		queryFn: async () => {
			const res = await client.api.salons[":id"].readiness.$get({ param: { id } });
			if (!res.ok) throw new Error(await errorMessage(res, "Failed to load checklist"));
			return res.json();
		},
		enabled: !!id,
	});
}

// agent mode
type AgentModeResponseType = InferResponseType<(typeof client.api.salons)[":id"]["agent-mode"]["$patch"], 200>;
type AgentModeRequestType = InferRequestType<(typeof client.api.salons)[":id"]["agent-mode"]["$patch"]>["json"];

export const useUpdateAgentMode = (id: string) => {
	const queryClient = useQueryClient();

	return useMutation<AgentModeResponseType, Error, AgentModeRequestType>({
		mutationFn: async (json) => {
			const res = await client.api.salons[":id"]["agent-mode"].$patch({ param: { id }, json });
			if (!res.ok) throw new Error(await errorMessage(res, "Failed to update receptionist"));
			return await res.json();
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["salons"] });
		},
	});
};

// publish / unpublish
type PublishResponseType = InferResponseType<(typeof client.api.salons)[":id"]["publish"]["$patch"], 200>;
type PublishRequestType = InferRequestType<(typeof client.api.salons)[":id"]["publish"]["$patch"]>["json"];

export const usePublishSalon = (id: string) => {
	const queryClient = useQueryClient();

	return useMutation<PublishResponseType, Error, PublishRequestType>({
		mutationFn: async (json) => {
			const res = await client.api.salons[":id"].publish.$patch({ param: { id }, json });
			if (!res.ok) throw new Error(await errorMessage(res, "Failed to update publish status"));
			return await res.json();
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["salons"] });
		},
	});
};