/**
 * Route Constants
 * Defines public, protected, and admin routes for authentication middleware
 */

export const PUBLIC_ROUTES = [
  "/", // Landing page (unauthenticated)
  "/signin",
  "/signup",
  "/error",
  "/forbidden",
  "/f/", // Public form submission routes
] as const;

/**
 * API endpoints that anonymous respondents call from public forms (`/f/[slug]`).
 * Matched by method + path because the same path can expose both public and
 * protected methods (e.g. POST submissions is public, DELETE submissions is not).
 */
export const PUBLIC_API_ROUTES: readonly { method: string; pattern: RegExp }[] =
  [
    { method: "POST", pattern: /^\/api\/forms\/[^/]+\/submissions\/?$/ },
    { method: "POST", pattern: /^\/api\/forms\/[^/]+\/analytics\/?$/ },
  ];

export const ADMIN_ROUTES = ["/admin", "/api/admin"] as const;

export const PROTECTED_ROUTES = ["/forms", "/api/forms"] as const;
