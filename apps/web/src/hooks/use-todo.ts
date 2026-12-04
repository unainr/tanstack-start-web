import { client } from "@/lib/hono";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { InferRequestType, InferResponseType } from "hono/client";
type ResponseType = InferResponseType<typeof client.api.todo.$post, 201>;
type RequestType = InferRequestType<typeof client.api.todo.$post>["json"];

export const useTodo = () => {
	const queryClient = useQueryClient();
	return useMutation<ResponseType, Error, RequestType>({
		mutationFn: async (json) => {
			const response = await client.api.todo.$post({ json });

			if (!response.ok) {
				throw new Error("Failed to create Todo");
			}

			return await response.json();
		},

		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["todo"] });
			// Refresh billing/navbar
		},
	});
};


export const getTodos = () => {

    return useQuery({
        queryKey: ["todo"],
        queryFn: async ()=>{
            const res = await client.api.todo.$get()
            if(!res.ok){
                throw new Error("Failed to fetch todos");
            }
            const data = await res.json();
            return data
        },
    });
  
}


  type todo =   InferResponseType<
  (typeof client.api.todo)[":id"]["$delete"]>
export function useDelete(id:string) {
	const queryClient = useQueryClient();

	return useMutation<todo ,Error>({
		mutationFn: async () => {
			const res = await client.api.todo[':id'].$delete({ param:{id}});

			if (!res.ok) throw new Error("Failed to delete chat");

			return res.json();
		},
		onSuccess: (_data, id) => {
			// invalidates every list variant (agent-scoped and "all"), since
			// chatKeys.all is a prefix of every list key
			queryClient.invalidateQueries({ queryKey: ["todo"] });
		},
	});
}