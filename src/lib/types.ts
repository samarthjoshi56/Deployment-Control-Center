export type DeploymentState = "READY" | "BUILDING" | "ERROR" | "QUEUED" | "CANCELED";
export type Environment = "production" | "preview" | "development";

export interface Deployment {
  id: string;
  name: string;
  url: string;
  state: DeploymentState;
  target: Environment;
  branch: string;
  commit: string;
  message: string;
  createdAt: string;
  durationSeconds: number;
  source: "vercel" | "demo";
}

export interface WorkflowRun {
  id: number;
  name: string;
  status: "completed" | "in_progress" | "queued";
  conclusion: "success" | "failure" | "cancelled" | null;
  branch: string;
  commit: string;
  message: string;
  createdAt: string;
  durationSeconds: number;
  url: string;
}
