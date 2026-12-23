import type { Deployment, WorkflowRun } from "./types";

const now = Date.now();
const ago = (minutes: number) => new Date(now - minutes * 60_000).toISOString();

export const demoDeployments: Deployment[] = [
  { id: "dpl_9a71c2", name: "deployment-control-center", url: "deployment-control-center.vercel.app", state: "READY", target: "production", branch: "main", commit: "c84f19a", message: "feat: add release overview and deployment filters", createdAt: ago(18), durationSeconds: 46, source: "demo" },
  { id: "dpl_8b62d1", name: "deployment-control-center", url: "dcc-git-feature-workflow.vercel.app", state: "BUILDING", target: "preview", branch: "feature/workflow-view", commit: "a91b0fd", message: "feat: show workflow run details", createdAt: ago(7), durationSeconds: 0, source: "demo" },
  { id: "dpl_7c53e0", name: "deployment-control-center", url: "dcc-git-fix-mobile-nav.vercel.app", state: "ERROR", target: "preview", branch: "fix/mobile-nav", commit: "18e6d04", message: "fix: correct mobile navigation overflow", createdAt: ago(95), durationSeconds: 31, source: "demo" },
  { id: "dpl_6d44f9", name: "deployment-control-center", url: "deployment-control-center-git-main.vercel.app", state: "READY", target: "production", branch: "main", commit: "7d2a1c0", message: "chore: update dependencies", createdAt: ago(260), durationSeconds: 42, source: "demo" },
  { id: "dpl_5e35a8", name: "deployment-control-center", url: "dcc-git-feature-dark-mode.vercel.app", state: "READY", target: "preview", branch: "feature/dark-mode", commit: "0b712fd", message: "feat: add theme preferences", createdAt: ago(500), durationSeconds: 39, source: "demo" }
];

export const demoWorkflows: WorkflowRun[] = [
  { id: 9021, name: "CI / Build and test", status: "completed", conclusion: "success", branch: "main", commit: "c84f19a", message: "feat: add release overview and deployment filters", createdAt: ago(20), durationSeconds: 58, url: "https://github.com/samarthjoshi56/Deployment-Control-Center/actions" },
  { id: 9020, name: "CI / Build and test", status: "in_progress", conclusion: null, branch: "feature/workflow-view", commit: "a91b0fd", message: "feat: show workflow run details", createdAt: ago(8), durationSeconds: 0, url: "https://github.com/samarthjoshi56/Deployment-Control-Center/actions" },
  { id: 9019, name: "CI / Build and test", status: "completed", conclusion: "failure", branch: "fix/mobile-nav", commit: "18e6d04", message: "fix: correct mobile navigation overflow", createdAt: ago(110), durationSeconds: 34, url: "https://github.com/samarthjoshi56/Deployment-Control-Center/actions" },
  { id: 9018, name: "CI / Build and test", status: "completed", conclusion: "success", branch: "main", commit: "7d2a1c0", message: "chore: update dependencies", createdAt: ago(275), durationSeconds: 61, url: "https://github.com/samarthjoshi56/Deployment-Control-Center/actions" }
];
