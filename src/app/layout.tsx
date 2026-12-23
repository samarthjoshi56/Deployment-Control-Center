import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Deployment Control Center",
  description: "A unified control plane for GitHub CI/CD and Vercel deployments."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
