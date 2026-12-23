import { NextResponse } from "next/server";
import { demoWorkflows } from "@/lib/demo-data";
import type { WorkflowRun } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const token = process.env.GITHUB_TOKEN;
  const owner = process.env.GITHUB_OWNER ?? "samarthjoshi56";
  const repo = process.env.GITHUB_REPO ?? "Deployment-Control-Center";
  if (!token) return NextResponse.json({ source: "demo", workflows: demoWorkflows });

  try {
    const response = await fetch(`https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/actions/runs?per_page=20`, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" },
      cache: "no-store"
    });
    if (!response.ok) throw new Error(`GitHub API returned ${response.status}`);
    const payload = await response.json();
    const workflows: WorkflowRun[] = (payload.workflow_runs ?? []).map((run: Record<string, unknown>) => {
      const headCommit = run.head_commit as { message?: string } | undefined;
      const started = Date.parse(String(run.run_started_at ?? run.created_at ?? Date.now()));
      const ended = run.updated_at ? Date.parse(String(run.updated_at)) : Date.now();
      return {
        id: Number(run.id),
        name: String(run.name ?? run.display_title ?? "GitHub Actions"),
        status: run.status === "completed" ? "completed" : run.status === "queued" ? "queued" : "in_progress",
        conclusion: run.conclusion as WorkflowRun["conclusion"],
        branch: String(run.head_branch ?? "unknown"),
        commit: String(run.head_sha ?? "").slice(0, 7),
        message: String(run.display_title ?? headCommit?.message ?? "Workflow run"),
        createdAt: new Date(String(run.created_at ?? Date.now())).toISOString(),
        durationSeconds: Math.max(0, Math.round((ended - started) / 1000)),
        url: String(run.html_url ?? "")
      };
    });
    return NextResponse.json({ source: "github", workflows });
  } catch {
    return NextResponse.json({ source: "demo", workflows: demoWorkflows, warning: "GitHub API unavailable; showing demo data." });
  }
}
