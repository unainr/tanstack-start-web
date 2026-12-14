import { client } from "#/lib/hono";
import { useMutation } from "@tanstack/react-query";
import type { InferRequestType, InferResponseType } from "hono/client";

type GeneratePost = typeof client.api.chat.$post;

export type GenerateRequest = InferRequestType<GeneratePost>["json"];
export type GenerateResponse = InferResponseType<GeneratePost, 200>;

export function useGenerateApp() {
	return useMutation<GenerateResponse, Error, GenerateRequest>({
		mutationFn: async (json) => {
			const res = await client.api.chat.$post({ json });

			if (!res.ok) {
				throw new Error("Generation failed");
			}

			const data = await res.json();
			console.log("generate response:", data); // check this in the browser console

			if (!data || !Array.isArray((data as any).screens)) {
				throw new Error("Server returned an unexpected response (no screens)");
			}

			return data;
		},
	});
}
