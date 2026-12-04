import { hc } from "hono/client"
import type { AppType } from "@backend/server";
import { env } from "./env";


export const client = hc<AppType>(env.apiUrl, {
  init: {
    credentials: "include",
  },
})