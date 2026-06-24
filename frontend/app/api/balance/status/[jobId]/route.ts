import { NextRequest, NextResponse } from "next/server";
import { getProxyHeaders } from "../../../proxy-helper";

export async function GET(req: NextRequest, { params }: { params: Promise<{ jobId: string }> }) {
  try {
    const { jobId } = await params;
    const backendUrl = process.env.BACKEND_URL || "http://localhost:5000";
    const backendRes = await fetch(`${backendUrl}/balance/status/${jobId}`, {
      method: "GET",
      headers: getProxyHeaders(req),
    });
    if (backendRes.ok) {
      const data = await backendRes.json();
      return NextResponse.json(data);
    }
    return NextResponse.json({ error: "Failed to get balancing job status from backend" }, { status: backendRes.status });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
