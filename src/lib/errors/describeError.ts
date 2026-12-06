/**
 * Turns low-level errors (Prisma, pg, network, HTTP) into short, human-friendly
 * copy for the UI. Pure and dependency-free so it can run on server and client.
 *
 * Detection is duck-typed on `code` / `message` so we never import Prisma or pg
 * into client bundles.
 */

export type ErrorKind =
  | "database-unavailable"
  | "database-misconfigured"
  | "offline"
  | "session-expired"
  | "forbidden"
  | "not-found"
  | "rate-limited"
  | "unknown";

export interface ErrorDescription {
  kind: ErrorKind;
  title: string;
  message: string;
  /** Whether trying again has a reasonable chance of succeeding. */
  retryable: boolean;
}

const DESCRIPTIONS: Record<ErrorKind, Omit<ErrorDescription, "kind">> = {
  "database-unavailable": {
    title: "We can't reach our database right now",
    message:
      "This is usually temporary — the database may be waking up or briefly unreachable. Please try again in a few seconds.",
    retryable: true,
  },
  "database-misconfigured": {
    title: "Our database isn't set up correctly",
    message:
      "The app couldn't read your data because of a server configuration problem. Trying again won't help — please contact the administrator.",
    retryable: false,
  },
  offline: {
    title: "You seem to be offline",
    message: "Check your internet connection and try again.",
    retryable: true,
  },
  "session-expired": {
    title: "Your session has expired",
    message: "Please sign in again to continue.",
    retryable: false,
  },
  forbidden: {
    title: "You don't have access to this",
    message: "Your account doesn't have permission to perform this action.",
    retryable: false,
  },
  "not-found": {
    title: "We couldn't find that",
    message: "It may have been moved or deleted.",
    retryable: false,
  },
  "rate-limited": {
    title: "Too many requests",
    message: "Please wait a moment before trying again.",
    retryable: true,
  },
  unknown: {
    title: "Something went wrong on our side",
    message:
      "We couldn't complete your request. Please try again — if it keeps happening, contact the administrator.",
    retryable: true,
  },
};

// Prisma: https://www.prisma.io/docs/orm/reference/error-reference
// pg / Node: libpq SQLSTATE + Node socket error codes
const UNAVAILABLE_CODES = new Set([
  "P1001", // can't reach database server
  "P1002", // database server timed out
  "P1008", // operation timed out
  "P1017", // server closed the connection
  "P2024", // timed out fetching a connection from the pool
  "ECONNREFUSED",
  "ECONNRESET",
  "ETIMEDOUT",
  "ENOTFOUND",
  "EAI_AGAIN",
  "57P01", // admin_shutdown (e.g. serverless compute suspended)
  "57P03", // cannot_connect_now
  "53300", // too_many_connections
  // Prisma driver-adapter error kinds (`meta.driverAdapterError.cause.kind`),
  // which can arrive without a P-code, e.g. when Neon drops a connection.
  "DatabaseNotReachable",
  "ConnectionClosed",
  "SocketTimeout",
  "TooManyConnections",
  "TlsConnectionError",
]);

const MISCONFIGURED_CODES = new Set([
  "P1000", // authentication failed
  "P1003", // database does not exist
  "P1010", // access denied
  "P2021", // table does not exist (pending migrations)
  "P2022", // column does not exist (pending migrations)
  "28P01", // invalid_password
  "28000", // invalid_authorization_specification
  "3D000", // invalid_catalog_name
  "42P01", // undefined_table
  "42703", // undefined_column
  "AuthenticationFailed",
  "DatabaseAccessDenied",
  "DatabaseDoesNotExist",
  "TableDoesNotExist",
  "ColumnNotFound",
]);

const UNAVAILABLE_MESSAGE =
  /can't reach database|connection terminated|connection timeout|timeout exceeded when trying to connect|server closed the connection|socket hang up|ECONNREFUSED|ETIMEDOUT|ENOTFOUND/i;

const HTTP_KIND: Record<number, ErrorKind> = {
  401: "session-expired",
  403: "forbidden",
  404: "not-found",
  429: "rate-limited",
  503: "database-unavailable",
};

/**
 * Collects identifying codes from an error, walking its `cause` chain and
 * Prisma's `meta.driverAdapterError` (driver adapters nest the original pg
 * error there as `{ kind, originalCode }`).
 */
function collectCodes(error: unknown, depth = 0): string[] {
  if (!error || typeof error !== "object" || depth > 5) return [];
  const { code, kind, originalCode, cause, meta } = error as Record<
    string,
    unknown
  >;
  const driverAdapterError = (meta as { driverAdapterError?: unknown })
    ?.driverAdapterError;

  return [
    ...[code, kind, originalCode].filter(
      (value): value is string => typeof value === "string",
    ),
    ...collectCodes(cause, depth + 1),
    ...collectCodes(driverAdapterError, depth + 1),
  ];
}

export function describeErrorKind(kind: ErrorKind): ErrorDescription {
  return { kind, ...DESCRIPTIONS[kind] };
}

/** Classifies an HTTP status returned by our API. */
export function describeHttpStatus(status: number): ErrorDescription {
  return describeErrorKind(HTTP_KIND[status] ?? "unknown");
}

/** Classifies any thrown value. */
export function describeError(error: unknown): ErrorDescription {
  const codes = collectCodes(error);
  const message = error instanceof Error ? error.message : String(error ?? "");

  if (codes.some((code) => MISCONFIGURED_CODES.has(code))) {
    return describeErrorKind("database-misconfigured");
  }

  if (
    codes.some((code) => UNAVAILABLE_CODES.has(code)) ||
    UNAVAILABLE_MESSAGE.test(message)
  ) {
    return describeErrorKind("database-unavailable");
  }

  // fetch() rejects with a TypeError when the network request itself fails.
  if (error instanceof TypeError && /fetch|network|load failed/i.test(message)) {
    return describeErrorKind("offline");
  }

  return describeErrorKind("unknown");
}
