import { NextRequest, NextResponse } from "next/server";
import { getProxyHeaders, handleProxyResponse } from "../../proxy-helper";

export async function POST(req: NextRequest) {
  try {
    const body = await req.text();
    const backendUrl = process.env.BACKEND_URL || "http://localhost:5000";
    const backendRes = await fetch(`${backendUrl}/balance/run`, {
      method: "POST",
      headers: getProxyHeaders(req),
      body,
      signal: req.signal,
    });
    return handleProxyResponse(backendRes);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
