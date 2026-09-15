import type { components } from "@/lib/api/generated/schema";

export type ApiProblem = components["schemas"]["ApiProblem"];

export class ApiClientError extends Error {
  readonly status: number;
  readonly code: string | undefined;
  readonly fieldErrors: Readonly<Record<string, readonly string[]>> | undefined;

  constructor(problem: ApiProblem, response: Response) {
    super(problem.detail ?? problem.title ?? `Request failed with HTTP ${response.status}.`);
    this.name = "ApiClientError";
    this.status = response.status;
    this.code = problem.code;
    this.fieldErrors = problem.fieldErrors;
  }
}

type ApiResult<T> = {
  data?: T;
  error?: unknown;
  response: Response;
};

export function unwrapApiResult<T>(result: ApiResult<T>): T {
  if (result.error !== undefined || !result.response.ok) {
    const fallback: ApiProblem = {
      status: result.response.status,
      title: "The request could not be completed.",
      detail: "Check your connection and try again.",
    };
    const problem = isApiProblem(result.error) ? result.error : fallback;
    throw new ApiClientError(problem, result.response);
  }

  return result.data as T;
}

function isApiProblem(value: unknown): value is ApiProblem {
  return (
    typeof value === "object" &&
    value !== null &&
    "status" in value &&
    typeof value.status === "number" &&
    "title" in value &&
    typeof value.title === "string"
  );
}

export function errorMessage(error: unknown): string {
  if (error instanceof ApiClientError || error instanceof Error) return error.message;
  return "The request could not be completed. Try again.";
}
