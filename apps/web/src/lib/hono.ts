import { hc } from "hono/client"
import type { AppType } from "@backend/server"
import { env } from "./env"

const authFetch: typeof fetch = async (input, init) => {
  const headers = new Headers(init?.headers)

  if (typeof window !== "undefined") {
    const clerk = (window as any).Clerk
    if (clerk && !clerk.loaded) await clerk.load()
    const token = await clerk?.session?.getToken()
    if (token) headers.set("Authorization", `Bearer ${token}`)
  }

  return fetch(input, { ...init, headers })
}

export const client = hc<AppType>(env.apiUrl, {
  fetch: authFetch,
})