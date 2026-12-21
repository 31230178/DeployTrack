import { useEffect, useMemo, useState } from "react";
import { Plus, Search, Trash2 } from "lucide-react";
import api, { errorMessage } from "../api";
import { EmptyState, Field, Modal, PageHeader, StatusBadge, Toast } from "../components/UI";

const blank = { project: "", version: "", environment: "Development", status: "Pending", notes: "" };

export default function Deployments() {
  const [items, setItems] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(blank);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");
  const load = async () => {
    try { const [d,p] = await Promise.all([api.get("/deployments"), api.get("/projects")]); setItems(d.data); setProjects(p.data); }
    catch (e) { setToast(errorMessage(e)); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);
  const filtered = useMemo(() => items.filter(d => (filter === "All" || d.status === filter) && `${d.project?.name || ""} ${d.version} ${d.environment}`.toLowerCase().includes(search.toLowerCase())), [items, filter, search]);
  const create = async e => {
    e.preventDefault(); setBusy(true); setToast("");
    try { await api.post("/deployments", form); setModal(false); setForm(blank); await load(); }
    catch (err) { setToast(errorMessage(err)); }
    finally { setBusy(false); }
  };
  const updateStatus = async (id, status) => {
    try { await api.put(`/deployments/${id}`, { status }); await load(); }
    catch (e) { setToast(errorMessage(e)); }
  };
  const remove = async d => {
    if (!window.confirm(`Delete deployment ${d.version}?`)) return;
    try { await api.delete(`/deployments/${d._id}`); await load(); }
    catch (e) { setToast(errorMessage(e)); }
  };
  return <>
    <PageHeader eyebrow="RELEASE OPERATIONS" title="Deployments" description="Create release records and follow each deployment through its lifecycle." action={<button className="primary-button" onClick={() => { setForm({...blank, project: projects[0]?._id || ""}); setModal(true); }}><Plus size={17}/> New deployment</button>}/>
    <Toast message={toast} onClose={() => setToast("")}/>
    <section className="panel list-panel"><div className="list-toolbar"><div className="search-box"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search deployments..."/></div><select className="filter-select" value={filter} onChange={e => setFilter(e.target.value)}><option>All</option><option>Pending</option><option>In Progress</option><option>Successful</option><option>Failed</option></select><span className="result-count">{filtered.length} records</span></div>
      {loading ? <div className="loading-card">Loading deployments...</div> : filtered.length ? <div className="table-wrap"><table><thead><tr><th>PROJECT / VERSION</th><th>ENVIRONMENT</th><th>DEPLOYED ON</th><th>STATUS</th><th>UPDATE STATUS</th><th>ACTIONS</th></tr></thead><tbody>{filtered.map(d => <tr key={d._id}><td><strong>{d.project?.name || "Deleted project"}</strong><small>{d.version}</small></td><td>{d.environment}</td><td>{new Date(d.deployedAt).toLocaleString()}</td><td><StatusBadge status={d.status}/></td><td><select className="table-select" value={d.status} onChange={e => updateStatus(d._id,e.target.value)} aria-label={`Update status for ${d.version}`}><option>Pending</option><option>In Progress</option><option>Successful</option><option>Failed</option></select></td><td><button className="icon-button danger-icon" onClick={() => remove(d)} title="Delete"><Trash2 size={16}/></button></td></tr>)}</tbody></table></div> : <EmptyState title="No deployments found" description={projects.length ? "Create a deployment record to start tracking a release." : "Add a project first, then create a deployment."} action={projects.length > 0 && <button className="primary-button" onClick={() => { setForm({...blank, project:projects[0]._id}); setModal(true); }}><Plus size={16}/> New deployment</button>}/>}
    </section>
    {modal && <Modal title="Create deployment" onClose={() => setModal(false)}><form className="modal-form" onSubmit={create}>
      <Field label="Project"><select required value={form.project} onChange={e => setForm({...form,project:e.target.value})}><option value="">Select a project</option>{projects.map(p => <option value={p._id} key={p._id}>{p.name}</option>)}</select></Field>
      <Field label="Version"><input required maxLength="30" value={form.version} onChange={e => setForm({...form,version:e.target.value})} placeholder="e.g. v1.0.0"/></Field>
      <div className="form-grid"><Field label="Environment"><select value={form.environment} onChange={e => setForm({...form,environment:e.target.value})}><option>Development</option><option>Testing</option><option>Production</option></select></Field><Field label="Initial status"><select value={form.status} onChange={e => setForm({...form,status:e.target.value})}><option>Pending</option><option>In Progress</option><option>Successful</option><option>Failed</option></select></Field></div>
      <Field label="Deployment notes"><textarea rows="3" maxLength="1000" value={form.notes} onChange={e => setForm({...form,notes:e.target.value})} placeholder="Optional release notes"/></Field>
      <div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setModal(false)}>Cancel</button><button className="primary-button" disabled={busy || !projects.length}>{busy ? "Saving..." : "Create deployment"}</button></div>
    </form></Modal>}
  </>;
}
