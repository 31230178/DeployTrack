import { useEffect, useState } from "react";
import { Activity, AlertCircle, ArrowDownRight, ArrowRight, ArrowUpRight, Boxes, CheckCircle2, Clock3, Rocket } from "lucide-react";
import { Link } from "react-router-dom";
import api, { errorMessage } from "../api";
import { PageHeader, StatusBadge } from "../components/UI";

const metrics = [
  { key: "totalProjects", label: "Total projects", icon: Boxes, tone: "blue" },
  { key: "totalDeployments", label: "Total deployments", icon: Rocket, tone: "violet" },
  { key: "successful", label: "Successful", icon: CheckCircle2, tone: "green" },
  { key: "failed", label: "Failed deployments", icon: AlertCircle, tone: "red" }
];

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api.get("/dashboard").then(r => setData(r.data)).catch(e => setError(errorMessage(e))).finally(() => setLoading(false));
  }, []);

  return <>
    <PageHeader eyebrow="WORKSPACE OVERVIEW" title="Good to see you." description="Here's what's happening across your release activity." action={<Link className="primary-button" to="/deployments"><Rocket size={16}/> New deployment</Link>}/>
    {error && <div className="notice error">{error}</div>}
    {loading ? <div className="loading-card">Loading your dashboard...</div> : <>
      <div className="metric-grid">{metrics.map(m => <div className="metric-card" key={m.key}><div className="metric-top"><span>{m.label}</span><div className={`metric-icon ${m.tone}`}><m.icon size={19}/></div></div><div className="metric-value">{data?.[m.key] ?? 0}</div><div className="metric-foot"><span className="metric-neutral">Updated from your workspace</span></div></div>)}</div>
      <div className="dashboard-lower">
        <section className="panel recent-panel"><div className="panel-heading"><div><h2>Recent deployments</h2><p>Your latest release activity</p></div><Link to="/deployments" className="text-link">View all <ArrowRight size={15}/></Link></div>
          {data?.recentDeployments?.length ? <div className="table-wrap"><table><thead><tr><th>PROJECT / VERSION</th><th>ENVIRONMENT</th><th>STATUS</th><th>DATE</th></tr></thead><tbody>{data.recentDeployments.map(d => <tr key={d._id}><td><strong>{d.project?.name || "Deleted project"}</strong><small>{d.version}</small></td><td>{d.environment}</td><td><StatusBadge status={d.status}/></td><td>{new Date(d.deployedAt).toLocaleDateString()}</td></tr>)}</tbody></table></div> : <div className="empty-inline"><Rocket size={22}/><strong>No deployments yet</strong><span>Create your first deployment to see activity here.</span><Link to="/deployments">Create deployment <ArrowRight size={14}/></Link></div>}
        </section>
        <section className="panel health-panel"><div className="panel-heading"><div><h2>Release snapshot</h2><p>Current workspace status</p></div><Activity size={19} className="muted-icon"/></div>
          <div className="snapshot-row"><div className="snapshot-icon green"><CheckCircle2 size={17}/></div><div><strong>Successful</strong><span>Completed deployments</span></div><b>{data?.successful || 0}</b></div>
          <div className="snapshot-row"><div className="snapshot-icon amber"><Clock3 size={17}/></div><div><strong>Pending / In progress</strong><span>Awaiting completion</span></div><b>{(data?.pending || 0) + (data?.inProgress || 0)}</b></div>
          <div className="snapshot-row"><div className="snapshot-icon red"><AlertCircle size={17}/></div><div><strong>Open issues</strong><span>Issues not yet resolved</span></div><b>{data?.openIssues || 0}</b></div>
          <Link to="/issues" className="secondary-button full-button">Review issues <ArrowRight size={15}/></Link>
        </section>
      </div>
    </>}
  </>;
}
