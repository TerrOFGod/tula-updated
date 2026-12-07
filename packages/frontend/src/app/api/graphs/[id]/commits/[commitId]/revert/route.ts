import { NextRequest } from "next/server";
import { getProxyHeaders, handleProxyResponse } from "../../../../../proxy-helper";

const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:5000";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string, commitId: string }> }) {
  const { id, commitId } = await params;
  const backendRes = await fetch(`${BACKEND_URL}/graphs/${id}/commits/${commitId}/revert`, {
    method: "POST",
    headers: getProxyHeaders(req),
    signal: req.signal,
  });
  return handleProxyResponse(backendRes);
}
