import { NextRequest, NextResponse } from "next/server";
import { getProxyHeaders, handleProxyResponse } from "../../../proxy-helper";

export async function POST(req: NextRequest, { params }: { params: Promise<{ jobId: string }> }) {
  try {
    const { jobId } = await params;
    const backendUrl = process.env.BACKEND_URL || "http://localhost:5000";
    const backendRes = await fetch(`${backendUrl}/balance/abort/${jobId}`, {
      method: "POST",
      headers: getProxyHeaders(req),
      signal: req.signal,
    });
    return handleProxyResponse(backendRes);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
