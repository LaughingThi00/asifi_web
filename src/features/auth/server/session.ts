import "server-only";

import { redirect } from "next/navigation";
import { cache } from "react";
import type { components } from "@/lib/api/generated/schema";
import { createServerApiClient } from "@/lib/api/server";

export type Session = components["schemas"]["Session"];

export const getServerSession = cache(async (): Promise<Session | null> => {
  try {
    const client = await createServerApiClient();
    const { data, response } = await client.GET("/auth/session");
    return response.ok && data ? data : null;
  } catch {
    return null;
  }
});

export async function requireUser(): Promise<Session> {
  const session = await getServerSession();
  if (!session) redirect("/login?next=/dashboard");
  return session;
}

export async function requireAdmin(): Promise<Session> {
  const session = await getServerSession();
  if (!session) redirect("/login?next=/admin");
  if (!session.isAdmin) redirect("/forbidden");
  return session;
}
