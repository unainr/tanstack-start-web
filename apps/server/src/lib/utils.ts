// packages/shared/src/slug.ts (or apps/server/src/utils/slug.ts)
import { customAlphabet } from "nanoid";

const suffix = customAlphabet("abcdefghijklmnopqrstuvwxyz0123456789", 4);

const RESERVED = new Set(["dashboard", "sign-in", "sign-up", "api", "onboarding", "settings", "admin"]);

export function generateSlug(name: string, withSuffix = false) {
  let base = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "salon";

  if (RESERVED.has(base)) base = `${base}-salon`;
  return withSuffix ? `${base}-${suffix()}` : base;
}