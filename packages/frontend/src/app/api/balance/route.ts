import { NextRequest, NextResponse } from "next/server";
import { combineProxySignal, getProxyHeaders, handleProxyResponse } from "../proxy-helper";

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    let parsed: { nodes?: unknown; edges?: unknown; parameters?: unknown; targets?: unknown[] } | null = null;
    try {
      parsed = JSON.parse(rawBody);
    } catch {
      return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
    }

    if (!parsed?.nodes || !parsed?.edges || !parsed?.parameters || !parsed?.targets || parsed.targets.length === 0) {
      return NextResponse.json(
        { error: "Missing required fields for balancing" },
        { status: 400 }
      );
    }

    // 1. Try to proxy the call to NestJS backend server
    try {
      const backendUrl = process.env.BACKEND_URL || "http://localhost:5000";
      const backendRes = await fetch(`${backendUrl}/balance`, {
        method: "POST",
        headers: getProxyHeaders(req),
        body: rawBody,
        signal: combineProxySignal(req.signal, 10000), // Balancing might take longer
      });

      return await handleProxyResponse(backendRes);
    } catch (err) {
      if (req.signal.aborted) {
        return NextResponse.json({ error: "Request aborted" }, { status: 499 });
      }
      console.log("[Gateway] NestJS balancing server offline, falling back to limited mode.", err);
    }

    // 2. Limited client fallback mode
    return NextResponse.json({
      bestParams: {},
      fitness: 999999,
      reports: [],
      isLimitedFallback: true,
      message: "[Local Fallback Mode] NestJS backend is offline. Parameter balancing requires the backend server.",
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Internal Server Error during parameter balancing" },
      { status: 500 }
    );
  }
}
