import { NextRequest, NextResponse } from "next/server";
import { combineProxySignal, getProxyHeaders, handleProxyResponse } from "../../proxy-helper";

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    let parsed: { nodes?: unknown; edges?: unknown; scenarioScript?: unknown } | null = null;
    try {
      parsed = JSON.parse(rawBody);
    } catch {
      return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
    }

    if (!parsed?.nodes || !parsed?.edges || !parsed?.scenarioScript) {
      return NextResponse.json(
        { error: "Missing required fields: nodes, edges, or scenarioScript" },
        { status: 400 }
      );
    }

    const backendUrl = process.env.BACKEND_URL || "http://localhost:5000";
    const backendRes = await fetch(`${backendUrl}/simulation/scenario`, {
      method: "POST",
      headers: getProxyHeaders(req),
      body: rawBody,
      signal: combineProxySignal(req.signal, 3000),
    });

    return handleProxyResponse(backendRes);
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "NestJS backend server is offline or returned an error" },
      { status: 503 }
    );
  }
}
