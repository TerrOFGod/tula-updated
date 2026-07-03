import { NextRequest, NextResponse } from "next/server";
import { getProxyHeaders } from "../proxy-helper";

export async function POST(req: NextRequest) {
  try {
    const { nodes, edges, formula, formulas } = await req.json();

    if (!nodes || !edges || (!formula && !formulas)) {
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
        body: JSON.stringify({ nodes, edges, formula, formulas }),
        signal: AbortSignal.timeout(10000),
      });

      if (backendRes.ok) {
        const data = await backendRes.json();
        return NextResponse.json(data);
      } else {
        const errData = await backendRes.text();
        console.error(`[Gateway] Backend returned error: ${backendRes.status}`, errData);
        return NextResponse.json(
          { error: `Backend verification failed with status ${backendRes.status}. Details: ${errData}` },
          { status: backendRes.status }
        );
      }
    } catch (err: any) {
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
