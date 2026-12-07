import { NextRequest } from "next/server";
import { getProxyHeaders, handleProxyResponse } from "../../../proxy-helper";

const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:5000";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.text();
  const backendRes = await fetch(`${BACKEND_URL}/graphs/${id}/meta`, {
    method: "PATCH",
    headers: getProxyHeaders(req),
    body,
    signal: req.signal,
  });
  return handleProxyResponse(backendRes);
}
