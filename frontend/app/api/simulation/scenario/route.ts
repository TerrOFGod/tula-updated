import { NextRequest, NextResponse } from "next/server";
import { getProxyHeaders } from "../../proxy-helper";

export async function POST(req: NextRequest) {
  try {
    const { nodes, edges, scenarioScript } = await req.json();

    if (!nodes || !edges || !scenarioScript) {
      return NextResponse.json(
        { error: "Missing required fields: nodes, edges, or scenarioScript" },
        { status: 400 }
      );
    }

    const backendUrl = process.env.BACKEND_URL || "http://localhost:5000";
    const backendRes = await fetch(`${backendUrl}/simulation/scenario`, {
      method: "POST",
      headers: getProxyHeaders(req),
      body: JSON.stringify({ nodes, edges, scenarioScript }),
      signal: AbortSignal.timeout(3000),
    });

    if (backendRes.ok) {
      const data = await backendRes.json();
      return NextResponse.json(data);
    }

    throw new Error("NestJS server error");
  } catch (err: any) {
    return NextResponse.json(
      { error: "NestJS backend server is offline or returned an error" },
      { status: 503 }
    );
  }
}
