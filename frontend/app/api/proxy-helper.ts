import { NextRequest } from "next/server";

/**
 * Extracts the authorization headers from an incoming NextRequest
 * and prepares standard headers for backend proxy fetches.
 */
export function getProxyHeaders(req: NextRequest): Record<string, string> {
  const authHeader = req.headers.get("Authorization");
  return {
    "Content-Type": "application/json",
    ...(authHeader ? { "Authorization": authHeader } : {}),
  };
}
