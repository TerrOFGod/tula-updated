import { NextRequest, NextResponse } from "next/server";
import { getProxyHeaders, handleProxyResponse } from "../../proxy-helper";

export async function POST(req: NextRequest) {
  try {
    const { nodes, edges, kSteps, nIterations, parameters } = await req.json();

    if (!nodes || !edges) {
      return NextResponse.json(
        { error: "Missing required fields: nodes or edges" },
        { status: 400 }
      );
    }

    const backendUrl = process.env.BACKEND_URL || "http://localhost:5000";
    const backendRes = await fetch(`${backendUrl}/simulation/simtrace`, {
      method: "POST",
      headers: getProxyHeaders(req),
      body: JSON.stringify({ nodes, edges, kSteps, nIterations, parameters }),
      signal: AbortSignal.timeout(30000), // SimTrace might take some time depending on N
    });

    return handleProxyResponse(backendRes);
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "NestJS backend server is offline or returned an error" },
      { status: 503 }
    );
  }
}
