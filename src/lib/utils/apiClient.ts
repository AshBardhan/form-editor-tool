import type { ApiResponse } from "@/lib/types/api";
import { describeError, describeHttpStatus } from "@/lib/errors/describeError";

/**
 * Error thrown by `readApiResponse`. `message` is always safe to show to users.
 */
export class ApiRequestError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "ApiRequestError";
  }
}

/**
 * Safely reads a response from our API.
 *
 * - Never throws a JSON `SyntaxError`: non-JSON bodies (HTML error pages,
 *   proxy/gateway errors, "Method Not Allowed", …) are handled gracefully.
 * - On failure throws `ApiRequestError` with the server's message when it sent
 *   one, otherwise a human-friendly message derived from the HTTP status.
 */
export async function readApiResponse<T>(
  response: Response,
): Promise<ApiResponse<T>> {
  let body: ApiResponse<T> | null = null;
  try {
    body = (await response.json()) as ApiResponse<T>;
  } catch {
    body = null;
  }

  if (!response.ok || !body || body.success === false) {
    const description = describeHttpStatus(response.status);
    throw new ApiRequestError(
      body?.error?.message ||
        `${description.title}. ${description.message}`,
      response.status,
    );
  }

  return body;
}

/**
 * Returns a message that is safe to show to users for anything caught around
 * a `fetch` + `readApiResponse` call.
 */
export function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiRequestError) return error.message;

  const description = describeError(error);
  return description.kind === "unknown"
    ? fallback
    : `${description.title}. ${description.message}`;
}
