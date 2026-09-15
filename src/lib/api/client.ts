import createClient, { type Middleware } from "openapi-fetch";
import { config } from "@/config/config";
import type { paths } from "@/lib/api/generated/schema";

const mutatingMethods = new Set(["POST", "PUT", "PATCH", "DELETE"]);
let csrfToken: string | null = null;
let csrfRequest: Promise<string> | null = null;

export function clearCsrfToken(): void {
  csrfToken = null;
  csrfRequest = null;
}

export async function getCsrfToken(): Promise<string> {
  if (csrfToken) return csrfToken;
  if (csrfRequest) return csrfRequest;

  csrfRequest = (async () => {
    const response = await fetch(`${config.api.url}/auth/csrf`, {
      credentials: "include",
      headers: { accept: "application/json" },
      cache: "no-store",
    });
    if (!response.ok) {
      throw new Error("Security verification could not start. Refresh the page and try again.");
    }
    const body: unknown = await response.json();
    if (
      typeof body !== "object" ||
      body === null ||
      !("csrfToken" in body) ||
      typeof body.csrfToken !== "string"
    ) {
      throw new Error(
        "The server returned an invalid security token. Refresh the page and try again.",
      );
    }
    csrfToken = body.csrfToken;
    return body.csrfToken;
  })();

  try {
    return await csrfRequest;
  } finally {
    csrfRequest = null;
  }
}

const csrfMiddleware: Middleware = {
  async onRequest({ request, schemaPath }) {
    if (mutatingMethods.has(request.method.toUpperCase()) && schemaPath !== "/auth/csrf") {
      request.headers.set("x-csrf-token", await getCsrfToken());
    }
    request.headers.set("accept", "application/json");
    return request;
  },
  onResponse({ response }) {
    if (response.status === 401 || response.status === 403) clearCsrfToken();
    return response;
  },
};

let browserClient: ReturnType<typeof createClient<paths>> | undefined;

export function getBrowserApiClient() {
  if (typeof window === "undefined") {
    throw new Error("getBrowserApiClient can only be used in a Client Component.");
  }
  if (!browserClient) {
    browserClient = createClient<paths>({
      baseUrl: config.api.url,
      credentials: "include",
    });
    browserClient.use(csrfMiddleware);
  }
  return browserClient;
}
