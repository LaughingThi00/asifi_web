import "server-only";

import { cookies } from "next/headers";
import createClient from "openapi-fetch";
import { config } from "@/config/config";
import type { paths } from "@/lib/api/generated/schema";

export async function createServerApiClient() {
  const cookieStore = await cookies();
  const cookieHeader = cookieStore
    .getAll()
    .map(({ name, value }) => `${name}=${value}`)
    .join("; ");

  return createClient<paths>({
    baseUrl: config.api.url,
    ...(cookieHeader ? { headers: { cookie: cookieHeader } } : {}),
    fetch: (request) => fetch(request, { cache: "no-store" }),
  });
}
