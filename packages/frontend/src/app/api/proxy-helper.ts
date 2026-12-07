import { NextRequest, NextResponse } from "next/server";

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

/**
 * Combines the incoming request abort signal with an optional proxy timeout.
 */
export function combineProxySignal(reqSignal: AbortSignal, timeoutMs?: number): AbortSignal {
  if (timeoutMs == null) return reqSignal;
  const timeoutSignal = AbortSignal.timeout(timeoutMs);
  return typeof AbortSignal.any === "function"
    ? AbortSignal.any([reqSignal, timeoutSignal])
    : timeoutSignal;
}

/**
 * Handles a backend fetch response, forwarding the actual status code
 * and parsed JSON/text errors to the client.
 */
export async function handleProxyResponse(backendRes: Response): Promise<NextResponse> {
  if (backendRes.ok) {
    if (backendRes.status === 204) {
      return new NextResponse(null, { status: 204 });
    }
    return new NextResponse(backendRes.body, {
      status: backendRes.status,
      headers: {
        "Content-Type": backendRes.headers.get("content-type") || "application/json",
      },
    });
  }

  const errText = await backendRes.text().catch(() => "");
  let errJson;
  try {
    errJson = JSON.parse(errText);
  } catch (e) {}

  return NextResponse.json(
    errJson || { error: errText || "NestJS server error" },
    { status: backendRes.status }
  );
}

