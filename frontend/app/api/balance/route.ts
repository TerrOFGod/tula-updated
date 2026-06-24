import { NextRequest, NextResponse } from "next/server";
import { getProxyHeaders } from "../proxy-helper";

export async function POST(req: NextRequest) {
  try {
    const {
      nodes,
      edges,
      parameters,
      targets,
      steps,
      generations,
      popSize,
      offspringSize,
    } = await req.json();

    if (!nodes || !edges || !parameters || !targets || targets.length === 0) {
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
        body: JSON.stringify({
          nodes,
          edges,
          parameters,
          targets,
          steps,
          generations,
          popSize,
          offspringSize,
        }),
        signal: AbortSignal.timeout(10000), // Balancing might take longer
      });

      if (backendRes.ok) {
        const data = await backendRes.json();
        return NextResponse.json(data);
      }
    } catch (err) {
      console.log("[Gateway] NestJS balancing server offline, falling back to limited mode.");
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
