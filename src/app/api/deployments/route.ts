import { NextResponse } from "next/server";
import { demoDeployments } from "@/lib/demo-data";
import type { Deployment, DeploymentState, Environment } from "@/lib/types";

export const dynamic = "force-dynamic";

function mapState(value: string): DeploymentState {
  if (value === "READY") return "READY";
  if (value === "ERROR") return "ERROR";
  if (value === "CANCELED") return "CANCELED";
  if (value === "QUEUED") return "QUEUED";
  return "BUILDING";
}

export async function GET() {
  const token = process.env.VERCEL_TOKEN;
  if (!token) return NextResponse.json({ source: "demo", deployments: demoDeployments });

  try {
    const teamId = process.env.VERCEL_TEAM_ID;
    const query = new URLSearchParams({ limit: "20" });
    if (teamId) query.set("teamId", teamId);
    const response = await fetch(`https://api.vercel.com/v6/deployments?${query}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store"
    });
    if (!response.ok) throw new Error(`Vercel API returned ${response.status}`);
    const payload = await response.json();
    const deployments: Deployment[] = (payload.deployments ?? []).map((item: Record<string, unknown>) => {
      const meta = (item.meta ?? {}) as Record<string, string>;
      const state = mapState(String(item.state ?? item.readyState ?? ""));
      return {
        id: String(item.uid ?? item.id ?? ""),
        name: String(item.name ?? "deployment"),
        url: String(item.url ?? ""),
        state,
        target: (item.target === "production" ? "production" : "preview") as Environment,
        branch: meta.githubCommitRef ?? "unknown",
        commit: (meta.githubCommitSha ?? "").slice(0, 7),
        message: meta.githubCommitMessage ?? "Deployment",
        createdAt: new Date(Number(item.createdAt ?? Date.now())).toISOString(),
        durationSeconds: item.createdAt && item.ready ? Math.max(0, Math.round((Number(item.ready) - Number(item.createdAt)) / 1000)) : 0,
        source: "vercel"
      };
    });
    return NextResponse.json({ source: "vercel", deployments });
  } catch {
    return NextResponse.json({ source: "demo", deployments: demoDeployments, warning: "Vercel API unavailable; showing demo data." });
  }
}
