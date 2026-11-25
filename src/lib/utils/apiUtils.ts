import { NextResponse } from "next/server";
import { ApiError, describeError } from "@/lib/errors";

function errorResponse(message: string, status: number) {
  return NextResponse.json(
    { success: false, error: { message } },
    { status },
  );
}

export async function apiHandler(fn: () => Promise<NextResponse>) {
  try {
    return await fn();
  } catch (error) {
    if (error instanceof ApiError) {
      return errorResponse(error.message, error.status);
    }

    // `await request.json()` throws a SyntaxError on a malformed body.
    if (error instanceof SyntaxError && /JSON/i.test(error.message)) {
      return errorResponse("The request body is not valid JSON.", 400);
    }

    console.error(error);

    const { kind, title, message } = describeError(error);
    if (kind === "database-unavailable") {
      return errorResponse(`${title}. ${message}`, 503);
    }

    return errorResponse(
      "An unexpected error occurred. Please try again later.",
      500,
    );
  }
}
