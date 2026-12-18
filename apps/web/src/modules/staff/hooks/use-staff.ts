import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { client } from "@/lib/hono";
import type { InferRequestType, InferResponseType } from "hono/client";

// read { error } from the server response so toasts show the real reason
async function errorMessage(res: { json(): Promise<unknown> }, fallback: string) {
	const body = (await res.json().catch(() => null)) as { error?: string } | null;
	return body?.error ?? fallback;
}

// create staff
type CreateResponseType = InferResponseType<typeof client.api.staff.$post, 201>;
type CreateRequestType = InferRequestType<typeof client.api.staff.$post>["json"];

export const useCreateStaff = () => {
	const queryClient = useQueryClient();

	return useMutation<CreateResponseType, Error, CreateRequestType>({
		mutationFn: async (json) => {
			const res = await client.api.staff.$post({ json });
			if (!res.ok) throw new Error(await errorMessage(res, "Failed to add staff member"));
			return await res.json();
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["staff"] });
		},
	});
};

// get staff of a salon
export function useStaff(salonId: string) {
	return useQuery({
		queryKey: ["staff", salonId],
		queryFn: async () => {
			const res = await client.api.staff.$get({ query: { salonId } });
			if (!res.ok) throw new Error(await errorMessage(res, "Failed to fetch staff"));
			return res.json();
		},
		enabled: !!salonId,
	});
}

// update staff (also used to activate / deactivate)
type UpdateResponseType = InferResponseType<(typeof client.api.staff)[":id"]["$patch"]>;
type UpdateRequestType = InferRequestType<(typeof client.api.staff)[":id"]["$patch"]>["json"];

export const useUpdateStaff = (id: string) => {
	const queryClient = useQueryClient();

	return useMutation<UpdateResponseType, Error, UpdateRequestType>({
		mutationFn: async (json) => {
			const res = await client.api.staff[":id"].$patch({ param: { id }, json });
			if (!res.ok) throw new Error(await errorMessage(res, "Failed to update staff member"));
			return await res.json();
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["staff"] });
		},
	});
};

// delete staff
type DeleteResponseType = InferResponseType<(typeof client.api.staff)[":id"]["$delete"]>;

export function useDeleteStaff(id: string) {
	const queryClient = useQueryClient();

	return useMutation<DeleteResponseType, Error>({
		mutationFn: async () => {
			const res = await client.api.staff[":id"]["$delete"]({ param: { id } });
			if (!res.ok) throw new Error(await errorMessage(res, "Failed to delete staff member"));
			return res.json();
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["staff"] });
		},
	});
}