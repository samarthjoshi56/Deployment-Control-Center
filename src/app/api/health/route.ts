import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "deployment-control-center",
    mode: process.env.GITHUB_TOKEN && process.env.VERCEL_TOKEN ? "configured" : "demo",
    timestamp: new Date().toISOString()
  });
}
