import { NextRequest, NextResponse } from "next/server";
import { combineProxySignal, getProxyHeaders, handleProxyResponse } from "../proxy-helper";

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    let parsed: { nodes?: unknown; edges?: unknown; formula?: unknown; formulas?: unknown } | null = null;
    try {
      parsed = JSON.parse(rawBody);
    } catch {
      return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
    }

    if (!parsed?.nodes || !parsed?.edges || (!parsed?.formula && !parsed?.formulas)) {
      return NextResponse.json(
        { error: "Missing required fields: nodes, edges, or formula/formulas" },
        { status: 400 }
      );
    }

    // 1. Try to proxy the call to NestJS backend server
    try {
      const backendUrl = process.env.BACKEND_URL || "http://localhost:5000";
      const backendRes = await fetch(`${backendUrl}/verify`, {
        method: "POST",
        headers: getProxyHeaders(req),
        body: rawBody,
        signal: combineProxySignal(req.signal, 10000),
      });

      if (backendRes.ok) {
        return handleProxyResponse(backendRes);
      } else {
        const errData = await backendRes.text();
        console.error(`[Gateway] Backend returned error: ${backendRes.status}`, errData);
        return NextResponse.json(
          { error: `Backend verification failed with status ${backendRes.status}. Details: ${errData}` },
          { status: backendRes.status }
        );
      }
    } catch (err: any) {
      if (req.signal.aborted) {
        return NextResponse.json({ error: "Request aborted" }, { status: 499 });
      }
      console.log("[Gateway] NestJS verification server offline or timed out.", err.message);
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
