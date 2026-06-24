import { NextRequest, NextResponse } from "next/server";
import { getProxyHeaders } from "../../../proxy-helper";

export async function POST(req: NextRequest, { params }: { params: Promise<{ jobId: string }> }) {
  try {
    const { jobId } = await params;
    const backendUrl = process.env.BACKEND_URL || "http://localhost:5000";
    const backendRes = await fetch(`${backendUrl}/balance/abort/${jobId}`, {
      method: "POST",
      headers: getProxyHeaders(req),
    });
    if (backendRes.ok) {
      const data = await backendRes.json();
      return NextResponse.json(data);
    }
    return NextResponse.json({ error: "Failed to abort balancing job on backend" }, { status: backendRes.status });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
