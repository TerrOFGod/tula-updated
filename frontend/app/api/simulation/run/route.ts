import { NextRequest, NextResponse } from "next/server";
import { getProxyHeaders } from "../../proxy-helper";

export async function POST(req: NextRequest) {
  try {
    const { nodes, edges, steps } = await req.json();

    if (!nodes || !edges) {
      return NextResponse.json(
        { error: "Missing required fields: nodes or edges" },
        { status: 400 }
      );
    }

    const backendUrl = process.env.BACKEND_URL || "http://localhost:5000";
    const backendRes = await fetch(`${backendUrl}/simulation/run`, {
      method: "POST",
      headers: getProxyHeaders(req),
      body: JSON.stringify({ nodes, edges, steps }),
      signal: AbortSignal.timeout(5000),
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
