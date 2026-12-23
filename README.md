# Deployment Control Center

A deployment operations dashboard for GitHub repositories and Vercel deployments.

## Product goals

- GitHub repository and workflow visibility.
- CI workflow run history and job status.
- Vercel deployment history and environment status.
- Release timeline, commit metadata, and deployment drill-down.
- Demo mode that works without API credentials.
- Optional live integrations configured through server-side environment variables.

## Architecture

- **Web:** Next.js App Router, TypeScript, Tailwind CSS.
- **API:** Next.js Route Handlers.
- **Integrations:** GitHub REST API and Vercel REST API.
- **Tests:** Vitest and Testing Library.
- **Deployment:** Vercel with Git-based deployments.

All provider tokens must remain on the server. Never expose secrets through NEXT_PUBLIC variables.

## Quick start

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

The application starts in demo mode when provider credentials are not configured.

## Environment variables

See `.env.example`. Configure credentials only in local environment files or the Vercel project settings. Do not commit credentials.

## Quality checks

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

## Integration setup

### GitHub

Create a GitHub token with read access to the repositories and Actions data you want to inspect. Set `GITHUB_TOKEN` and `GITHUB_OWNER`.

### Vercel

Create a Vercel access token with read access to the projects and deployments you want to inspect. Set `VERCEL_TOKEN` and, when needed, `VERCEL_TEAM_ID`.

The dashboard remains usable in demo mode when these values are absent.

## Security

- Provider credentials are read only by server-side route handlers.
- API routes return normalized, minimum-required data.
- Tokens are never sent to the browser.
- Do not commit `.env.local`.
