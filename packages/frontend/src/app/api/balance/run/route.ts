import { NextRequest, NextResponse } from "next/server";
import { getProxyHeaders } from "../../proxy-helper";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const backendUrl = process.env.BACKEND_URL || "http://localhost:5000";
    const backendRes = await fetch(`${backendUrl}/balance/run`, {
      method: "POST",
      headers: getProxyHeaders(req),
      body: JSON.stringify(body),
    });
    if (backendRes.ok) {
      const data = await backendRes.json();
      return NextResponse.json(data);
    }
    return NextResponse.json({ error: "Failed to start async balancing job on backend" }, { status: backendRes.status });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
