"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowDownRight, ArrowUpRight, Bell, Box, Check, CheckCircle2, ChevronDown,
  CircleDot, Clock3, Cloud, Code2, ExternalLink, GitBranch, GitCommitHorizontal,
  Github, Layers3, LayoutDashboard, ListFilter, LoaderCircle, RefreshCw, Rocket,
  Search, Settings2, ShieldCheck, TerminalSquare, Workflow, XCircle, Zap
} from "lucide-react";
import { demoDeployments, demoWorkflows } from "@/lib/demo-data";
import { shortDuration, successRate, timeAgo } from "@/lib/format";
import type { Deployment, WorkflowRun } from "@/lib/types";

type Tab = "Overview" | "Deployments" | "Workflows" | "Integrations";
type IntegrationState = { github: { configured: boolean; owner: string; repo: string }; vercel: { configured: boolean; teamConfigured: boolean; projectConfigured: boolean } };

function Status({ state }: { state: string }) {
  const cls = state === "READY" || state === "success" ? "ready" : state === "ERROR" || state === "failure" ? "error" : state === "BUILDING" || state === "in_progress" ? "building" : "queued";
  const label = state === "READY" ? "Ready" : state === "ERROR" ? "Failed" : state === "BUILDING" ? "Building" : state === "success" ? "Passed" : state === "failure" ? "Failed" : state === "in_progress" ? "Running" : state === "CANCELED" ? "Canceled" : "Queued";
  return <span className={`status ${cls}`}><i className="status-dot"/>{label}</span>;
}

function Metric({ label, value, foot, icon: Icon, accent }: { label: string; value: string; foot: string; icon: typeof Rocket; accent?: string }) {
  return <div className="metric"><div className="metric-head"><span>{label}</span><Icon size={14} color={accent ?? "#8795ab"}/></div><div className="metric-value">{value}</div><div className="metric-foot">{foot}</div></div>;
}

export default function Home() {
  const [tab, setTab] = useState<Tab>("Overview");
  const [deployments, setDeployments] = useState<Deployment[]>(demoDeployments);
  const [workflows, setWorkflows] = useState<WorkflowRun[]>(demoWorkflows);
  const [source, setSource] = useState("demo");
  const [integration, setIntegration] = useState<IntegrationState | null>(null);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  const refresh = async () => {
    setLoading(true);
    try {
      const [d, w, i] = await Promise.all([
        fetch("/api/deployments", { cache: "no-store" }).then(r => r.json()),
        fetch("/api/workflows", { cache: "no-store" }).then(r => r.json()),
        fetch("/api/integrations", { cache: "no-store" }).then(r => r.json())
      ]);
      setDeployments(d.deployments?.length ? d.deployments : demoDeployments);
      setWorkflows(w.workflows?.length ? w.workflows : demoWorkflows);
      setSource(d.source === "vercel" || w.source === "github" ? "live" : "demo");
      setIntegration(i);
      setLastUpdated(new Date());
    } catch {
      setDeployments(demoDeployments);
      setWorkflows(demoWorkflows);
      setSource("demo");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void refresh(); }, []);

  const ready = deployments.filter(d => d.state === "READY").length;
  const failures = deployments.filter(d => d.state === "ERROR").length;
  const passedRuns = workflows.filter(w => w.conclusion === "success").length;
  const completedRuns = workflows.filter(w => w.status === "completed").length;
  const rate = successRate(passedRuns, completedRuns);
  const filtered = useMemo(() => deployments.filter(d => {
    const statusMatch = filter === "All" || (filter === "Successful" && d.state === "READY") || (filter === "Failed" && d.state === "ERROR") || (filter === "Building" && d.state === "BUILDING");
    const searchMatch = [d.branch, d.message, d.commit, d.id].join(" ").toLowerCase().includes(search.toLowerCase());
    return statusMatch && searchMatch;
  }), [deployments, filter, search]);

  const nav = [
    { label: "Overview" as Tab, icon: LayoutDashboard },
    { label: "Deployments" as Tab, icon: Rocket },
    { label: "Workflows" as Tab, icon: Workflow },
    { label: "Integrations" as Tab, icon: Layers3 }
  ];

  return <div className="shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><Layers3 size={17}/></div><div><div className="brand-name">Deploy<span style={{color:"#8eabff"}}>Center</span></div><div className="brand-sub">RELEASE OPERATIONS</div></div></div>
      <div className="nav-label">WORKSPACE</div>
      {nav.map(n => <button key={n.label} className={`nav-item ${tab === n.label ? "active" : ""}`} onClick={() => setTab(n.label)}><n.icon size={15}/><span>{n.label}</span></button>)}
      <div className="nav-label" style={{marginTop:18}}>RESOURCES</div>
      <a className="nav-item" href="https://github.com/samarthjoshi56/Deployment-Control-Center/actions" target="_blank" rel="noreferrer"><Github size={15}/><span>GitHub Actions</span><ExternalLink size={11} style={{marginLeft:"auto"}}/></a>
      <a className="nav-item" href="https://vercel.com/dashboard" target="_blank" rel="noreferrer"><Cloud size={15}/><span>Vercel Dashboard</span><ExternalLink size={11} style={{marginLeft:"auto"}}/></a>
      <div className="nav-spacer"/>
      <div className="connection"><div className="connection-row"><span>INTEGRATION STATUS</span><span className="connection-state">{source === "live" ? "LIVE" : "DEMO"}</span></div><div className="connection-copy">Connect GitHub and Vercel to replace sample data with live deployment information.</div></div>
      <button className="nav-item" onClick={() => setTab("Integrations")}><Settings2 size={15}/><span>Settings</span></button>
    </aside>

    <main className="main">
      <header className="topbar">
        <div className="crumb">Workspace <span style={{color:"#525b68",padding:"0 7px"}}>/</span> <strong>{tab}</strong></div>
        <div className="top-right"><div className="live-pill"><span className="dot"/>{source === "live" ? "Live data connected" : "Demo environment"}</div><button className="btn" onClick={() => void refresh()} title="Refresh data" aria-label="Refresh data"><RefreshCw size={13} className={loading ? "spin" : ""}/></button><div className="avatar">SJ</div></div>
      </header>

      <div className="content">
        {tab === "Overview" && <>
          <div className="page-heading"><div><div className="eyebrow">OPERATIONS / OVERVIEW</div><h1>Deployment overview</h1><div className="page-sub">Monitor releases, build health and delivery activity across your projects.</div></div><div className="actions"><button className="btn" onClick={() => setTab("Integrations")}><Settings2 size={13}/> Configure sources</button><button className="btn primary" onClick={() => void refresh()}><RefreshCw size={13}/> Refresh data</button></div></div>
          <div className="metrics">
            <Metric label="Total deployments" value={String(deployments.length)} foot="Latest 20 records or demo sample" icon={Rocket}/>
            <Metric label="Successful deployments" value={String(ready)} foot="Ready to serve traffic" icon={CheckCircle2} accent="#5fdaa0"/>
            <Metric label="Failed deployments" value={String(failures)} foot="Requires investigation" icon={XCircle} accent="#ff7777"/>
            <Metric label="CI success rate" value={`${rate}%`} foot={`${passedRuns} passed of ${completedRuns} completed`} icon={Activity} accent="#83a8ff"/>
          </div>

          <div className="overview-grid">
            <section className="panel">
              <div className="panel-head"><div><div className="panel-title">Delivery pipeline</div><div className="panel-sub">From source commit to production release</div></div><span className="status ready">Operational model</span></div>
              <div className="panel-body">
                <div className="pipeline"><div className="pipe-step"><Github size={13}/> Git push</div><div className="pipe-line"/><div className="pipe-step"><Workflow size={13}/> CI checks</div><div className="pipe-line"/><div className="pipe-step"><Box size={13}/> Build</div><div className="pipe-line"/><div className="pipe-step"><Cloud size={13}/> Deploy</div></div>
                <div className="chart-wrap"><svg viewBox="0 0 640 205" width="100%" height="100%" role="img" aria-label="Deployment activity over the last seven days">
                  {[35,78,121,164].map(y=><g key={y}><line x1="36" y1={y} x2="625" y2={y} stroke="#28303c" strokeDasharray="3 5"/><text x="4" y={y+3} fill="#687384" fontSize="9">{Math.round((200-y)/2)}</text></g>)}
                  <path d="M36 121 C76 110 87 134 120 111 S165 87 205 104 S258 125 290 82 S350 90 376 68 S430 86 458 61 S515 82 548 52 S593 64 625 38" fill="none" stroke="#8baaff" strokeWidth="2.4" strokeLinecap="round"/>
                  <path d="M36 121 C76 110 87 134 120 111 S165 87 205 104 S258 125 290 82 S350 90 376 68 S430 86 458 61 S515 82 548 52 S593 64 625 38 L625 178 L36 178Z" fill="url(#area)" opacity=".22"/>
                  <defs><linearGradient id="area" x1="0" x2="0" y1="0" y2="1"><stop stopColor="#8baaff"/><stop offset="1" stopColor="#8baaff" stopOpacity="0"/></linearGradient></defs>
                  {["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map((d,i)=><text key={d} x={38+i*95} y="198" fill="#707b8b" fontSize="9">{d}</text>)}
                </svg></div>
                <div className="chart-legend"><span><i className="legend-dot" style={{background:"#8baaff"}}/>Deployment activity (illustrative)</span><span>Last 7 days</span></div>
              </div>
            </section>
            <section className="panel">
              <div className="panel-head"><div><div className="panel-title">Recent workflow runs</div><div className="panel-sub">GitHub Actions · latest activity</div></div><button className="btn" onClick={() => setTab("Workflows")}>View all <ArrowUpRight size={12}/></button></div>
              <div className="panel-body"><div className="workflow-list">
                {workflows.slice(0,4).map(w=><div className="workflow-row" key={w.id}><div><div className="workflow-name">{w.name}</div><div className="workflow-meta">{w.branch} · {timeAgo(w.createdAt)}</div></div><Status state={w.status === "completed" ? String(w.conclusion) : w.status}/></div>)}
              </div></div>
            </section>
          </div>

          <section className="panel" style={{marginBottom:14}}>
            <div className="panel-head"><div><div className="panel-title">Latest deployments</div><div className="panel-sub">Recent deployments across configured environments</div></div><button className="btn" onClick={() => setTab("Deployments")}>All deployments <ArrowUpRight size={12}/></button></div>
            <DeploymentTable deployments={deployments.slice(0,5)}/>
          </section>
          <section className="panel">
            <div className="panel-head"><div><div className="panel-title">Activity feed</div><div className="panel-sub">Recent release and build events</div></div><span className="mono">UPDATED {lastUpdated.toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})}</span></div>
            <div className="panel-body">{[...deployments.slice(0,3).map(d=>({id:d.id,title:d.state === "READY" ? "Deployment completed" : d.state === "ERROR" ? "Deployment failed" : "Deployment in progress",meta:d.message,time:d.createdAt,icon:Rocket})),...workflows.slice(0,2).map(w=>({id:String(w.id),title:"Workflow "+(w.conclusion ?? w.status),meta:w.message,time:w.createdAt,icon:Workflow}))].sort((a,b)=>b.time.localeCompare(a.time)).slice(0,4).map(a=><div className="activity" key={a.id}><div className="activity-icon"><a.icon size={13}/></div><div><div className="activity-title">{a.title}</div><div className="activity-meta">{a.meta} · {timeAgo(a.time)}</div></div></div>)}</div>
          </section>
        </>}

        {tab === "Deployments" && <><div className="page-heading"><div><div className="eyebrow">DELIVERY / RELEASES</div><h1>Deployments</h1><div className="page-sub">Review deployment state, source branch, commit and duration.</div></div><button className="btn primary" onClick={() => void refresh()}><RefreshCw size={13}/> Refresh</button></div>
          <div className="metrics"><Metric label="All deployments" value={String(deployments.length)} foot="Available records" icon={Rocket}/><Metric label="Ready" value={String(ready)} foot="Successful releases" icon={CheckCircle2}/><Metric label="Failed" value={String(failures)} foot="Failed builds or releases" icon={XCircle}/><Metric label="In progress" value={String(deployments.filter(d=>d.state==="BUILDING").length)} foot="Currently building" icon={LoaderCircle}/></div>
          <section className="panel"><div className="panel-head"><div className="filters">{["All","Successful","Failed","Building"].map(f=><button key={f} className={`filter ${filter===f?"active":""}`} onClick={()=>setFilter(f)}>{f}</button>)}</div><div style={{display:"flex",alignItems:"center",gap:7}}><Search size={13} color="#7c8797"/><input className="input" style={{width:185,padding:"7px 9px"}} placeholder="Search branch, commit..." value={search} onChange={e=>setSearch(e.target.value)}/></div></div><DeploymentTable deployments={filtered}/>{filtered.length===0&&<div className="empty">No deployments match this filter.</div>}</section>
        </>}

        {tab === "Workflows" && <><div className="page-heading"><div><div className="eyebrow">AUTOMATION / CI</div><h1>Workflow runs</h1><div className="page-sub">GitHub Actions execution history and pipeline health.</div></div><a className="btn primary" href="https://github.com/samarthjoshi56/Deployment-Control-Center/actions" target="_blank" rel="noreferrer"><Github size={13}/> Open Actions <ExternalLink size={12}/></a></div>
          <div className="metrics"><Metric label="Workflow runs" value={String(workflows.length)} foot="Latest available runs" icon={Workflow}/><Metric label="Passed" value={String(passedRuns)} foot="Successful completed runs" icon={CheckCircle2}/><Metric label="Failed" value={String(workflows.filter(w=>w.conclusion==="failure").length)} foot="Runs requiring attention" icon={XCircle}/><Metric label="Success rate" value={`${rate}%`} foot="Completed runs only" icon={Activity}/></div>
          <section className="panel"><div className="panel-head"><div><div className="panel-title">Execution history</div><div className="panel-sub">Workflow, branch, commit and result</div></div><span className="mono">GITHUB ACTIONS</span></div><div className="table-wrap"><table className="table"><thead><tr><th>WORKFLOW</th><th>BRANCH</th><th>COMMIT</th><th>RESULT</th><th>DURATION</th><th>STARTED</th><th/></tr></thead><tbody>{workflows.map(w=><tr key={w.id}><td><div className="commit-main">{w.name}</div><div className="commit-sub">{w.message}</div></td><td><span className="branch">{w.branch}</span></td><td className="mono">{w.commit}</td><td><Status state={w.status==="completed"?String(w.conclusion):w.status}/></td><td>{shortDuration(w.durationSeconds)}</td><td>{timeAgo(w.createdAt)}</td><td><a href={w.url} target="_blank" rel="noreferrer" aria-label="Open workflow run"><ExternalLink size={13}/></a></td></tr>)}</tbody></table></div></section>
        </>}

        {tab === "Integrations" && <><div className="page-heading"><div><div className="eyebrow">CONFIGURATION / PROVIDERS</div><h1>Integrations</h1><div className="page-sub">Connect GitHub and Vercel using server-side environment variables.</div></div><span className="status building">Credentials stay server-side</span></div>
          <div className="integration-grid">
            <div className="integration-card"><div className="integration-logo"><Github size={20}/></div><div className="integration-title">GitHub</div><div className="integration-desc">Read repository workflow runs, commit metadata and Actions history. Use a fine-grained token with read-only repository and Actions permissions.</div><div className="connection-row"><span>Connection</span><Status state={integration?.github.configured?"READY":"BUILDING"}/></div><div className="integration-desc">{integration?.github.configured?"Token detected on server.":"Set GITHUB_TOKEN in .env.local or Vercel project settings."}</div><div className="integration-desc">Repository: {integration?.github.owner ?? "samarthjoshi56"} / {integration?.github.repo ?? "Deployment-Control-Center"}</div></div>
            <div className="integration-card"><div className="integration-logo"><Cloud size={20}/></div><div className="integration-title">Vercel</div><div className="integration-desc">Read project deployment history, preview and production targets, commit metadata and build status.</div><div className="connection-row"><span>Connection</span><Status state={integration?.vercel.configured?"READY":"BUILDING"}/></div><div className="integration-desc">{integration?.vercel.configured?"Token detected on server.":"Set VERCEL_TOKEN in .env.local or Vercel project settings."}</div><div className="integration-desc">Team ID: {integration?.vercel.teamConfigured?"Configured":"Optional for personal scope"} · Project ID: {integration?.vercel.projectConfigured?"Configured":"Optional"}</div></div>
          </div>
          <section className="panel" style={{marginTop:14}}><div className="panel-head"><div><div className="panel-title">Local setup</div><div className="panel-sub">Configure credentials without exposing them to the browser</div></div><ShieldCheck size={16} color="#69d8a2"/></div><div className="panel-body"><p style={{color:"#a4adbb",fontSize:11,lineHeight:1.7,marginTop:0}}>1. Copy <code>.env.example</code> to <code>.env.local</code>.<br/>2. Add a GitHub fine-grained token with read access to repository metadata and Actions.<br/>3. Add a Vercel token with permission to read deployments and projects.<br/>4. Restart the development server. The dashboard will switch from demo data to live data for configured integrations.</p><button className="btn" onClick={()=>void refresh()}><RefreshCw size={13}/> Check integrations</button></div></section>
        </>}
      </div>
      <footer className="footer"><span>DEPLOYCENTER · RELEASE OPERATIONS</span><span>{source==="live"?"Connected providers":"Demo data · Configure integrations for live records"} · Refresh {timeAgo(lastUpdated.toISOString())}</span></footer>
    </main>
  </div>;
}

function DeploymentTable({ deployments }: { deployments: Deployment[] }) {
  return <div className="table-wrap"><table className="table"><thead><tr><th>DEPLOYMENT</th><th>BRANCH</th><th>COMMIT</th><th>STATUS</th><th>ENVIRONMENT</th><th>DURATION</th><th>CREATED</th><th/></tr></thead><tbody>
    {deployments.map(d=><tr key={d.id}><td><div className="commit-main">{d.name}</div><div className="commit-sub">{d.message}</div></td><td><span className="branch">{d.branch}</span></td><td className="mono">{d.commit}</td><td><Status state={d.state}/></td><td>{d.target}</td><td>{shortDuration(d.durationSeconds)}</td><td>{timeAgo(d.createdAt)}</td><td>{d.url&&<a href={`https://${d.url}`} target="_blank" rel="noreferrer" aria-label="Open deployment"><ExternalLink size={13}/></a>}</td></tr>)}
  </tbody></table></div>;
}
