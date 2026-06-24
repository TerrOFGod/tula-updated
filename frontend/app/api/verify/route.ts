import { NextRequest, NextResponse } from "next/server";
import { getProxyHeaders } from "../proxy-helper";

export async function POST(req: NextRequest) {
  try {
    const { nodes, edges, formula } = await req.json();

    if (!nodes || !edges || !formula) {
      return NextResponse.json(
        { error: "Missing required fields: nodes, edges, or formula" },
        { status: 400 }
      );
    }

    // 1. Try to proxy the call to NestJS backend server
    try {
      const backendUrl = process.env.BACKEND_URL || "http://localhost:5000";
      const backendRes = await fetch(`${backendUrl}/verify`, {
        method: "POST",
        headers: getProxyHeaders(req),
        body: JSON.stringify({ nodes, edges, formula }),
        signal: AbortSignal.timeout(3000),
      });

      if (backendRes.ok) {
        const data = await backendRes.json();
        return NextResponse.json(data);
      }
    } catch (err) {
      console.log("[Gateway] NestJS verification server offline, falling back to limited mode.");
    }

    // 2. Limited client fallback mode
    return NextResponse.json({
      satisfied: false,
      message: "[Local Fallback Mode] Backend is currently offline. Verification solver is disabled.",
      tool: "none",
      code: "",
      isLimitedFallback: true,
      cliExecuted: false,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}
