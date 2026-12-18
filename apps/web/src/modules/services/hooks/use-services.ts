import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { client } from "@/lib/hono";
import type { InferRequestType, InferResponseType } from "hono/client";

// read { error } from the server response so toasts show the real reason
async function errorMessage(res: { json(): Promise<unknown> }, fallback: string) {
	const body = (await res.json().catch(() => null)) as { error?: string } | null;
	return body?.error ?? fallback;
}

// create service
type CreateResponseType = InferResponseType<typeof client.api.services.$post, 201>;
type CreateRequestType = InferRequestType<typeof client.api.services.$post>["json"];

export const useCreateService = () => {
	const queryClient = useQueryClient();

	return useMutation<CreateResponseType, Error, CreateRequestType>({
		mutationFn: async (json) => {
			const res = await client.api.services.$post({ json });
			if (!res.ok) throw new Error(await errorMessage(res, "Failed to add service"));
			return await res.json();
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["services"] });
		},
	});
};

// get services of a salon
export function useServices(salonId: string) {
	return useQuery({
		queryKey: ["services", salonId],
		queryFn: async () => {
			const res = await client.api.services.$get({ query: { salonId } });
			if (!res.ok) throw new Error(await errorMessage(res, "Failed to fetch services"));
			return res.json();
		},
		enabled: !!salonId,
	});
}

// update service (also activate / deactivate)
type UpdateResponseType = InferResponseType<(typeof client.api.services)[":id"]["$patch"]>;
type UpdateRequestType = InferRequestType<(typeof client.api.services)[":id"]["$patch"]>["json"];

export const useUpdateService = (id: string) => {
	const queryClient = useQueryClient();

	return useMutation<UpdateResponseType, Error, UpdateRequestType>({
		mutationFn: async (json) => {
			const res = await client.api.services[":id"].$patch({ param: { id }, json });
			if (!res.ok) throw new Error(await errorMessage(res, "Failed to update service"));
			return await res.json();
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["services"] });
		},
	});
};

// delete service
type DeleteResponseType = InferResponseType<(typeof client.api.services)[":id"]["$delete"]>;

export function useDeleteService(id: string) {
	const queryClient = useQueryClient();

	return useMutation<DeleteResponseType, Error>({
		mutationFn: async () => {
			const res = await client.api.services[":id"]["$delete"]({ param: { id } });
			if (!res.ok) throw new Error(await errorMessage(res, "Failed to delete service"));
			return res.json();
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["services"] });
		},
	});
}