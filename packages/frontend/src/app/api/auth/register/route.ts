import { NextRequest, NextResponse } from "next/server";
import { handleProxyResponse } from "../../proxy-helper";

export async function POST(req: NextRequest) {
  try {
    const body = await req.text();
    const backendUrl = process.env.BACKEND_URL || "http://localhost:5000";
    const res = await fetch(`${backendUrl}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: body || "{}",
      signal: req.signal,
    });
    return handleProxyResponse(res);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
