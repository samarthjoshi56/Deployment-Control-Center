import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    github: { configured: Boolean(process.env.GITHUB_TOKEN), owner: process.env.GITHUB_OWNER ?? "samarthjoshi56", repo: process.env.GITHUB_REPO ?? "Deployment-Control-Center" },
    vercel: { configured: Boolean(process.env.VERCEL_TOKEN), teamConfigured: Boolean(process.env.VERCEL_TEAM_ID), projectConfigured: Boolean(process.env.VERCEL_PROJECT_ID) }
  });
}
