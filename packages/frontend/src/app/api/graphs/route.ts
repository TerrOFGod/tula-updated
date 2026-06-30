import { NextRequest } from "next/server";
import { getProxyHeaders, handleProxyResponse } from "../proxy-helper";

const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:5000";

export async function GET(req: NextRequest) {
  const backendRes = await fetch(`${BACKEND_URL}/graphs`, {
    headers: getProxyHeaders(req),
  });
  return handleProxyResponse(backendRes);
}

export async function POST(req: NextRequest) {
  const body = await req.text();
  const backendRes = await fetch(`${BACKEND_URL}/graphs`, {
    method: "POST",
    headers: getProxyHeaders(req),
    body,
  });
  return handleProxyResponse(backendRes);
}
