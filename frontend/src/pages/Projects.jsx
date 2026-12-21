import { useEffect, useMemo, useState } from "react";
import { Edit3, Plus, Search, Trash2 } from "lucide-react";
import api, { errorMessage } from "../api";
import { EmptyState, Field, Modal, PageHeader, StatusBadge, Toast } from "../components/UI";

const blank = { name: "", description: "", technology: "MERN", environment: "Development", status: "Active" };

export default function Projects() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(blank);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");
  const load = () => api.get("/projects").then(r => setItems(r.data)).catch(e => setToast(errorMessage(e))).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);
  const filtered = useMemo(() => items.filter(p => `${p.name} ${p.technology} ${p.environment}`.toLowerCase().includes(search.toLowerCase())), [items, search]);
  const openCreate = () => { setEditing(null); setForm(blank); setModal(true); };
  const openEdit = p => { setEditing(p); setForm({ name: p.name, description: p.description, technology: p.technology, environment: p.environment, status: p.status }); setModal(true); };
  const save = async e => {
    e.preventDefault(); setBusy(true); setToast("");
    try {
      if (editing) await api.put(`/projects/${editing._id}`, form);
      else await api.post("/projects", form);
      setModal(false); await load();
    } catch (err) { setToast(errorMessage(err)); }
    finally { setBusy(false); }
  };
  const remove = async p => {
    if (!window.confirm(`Delete "${p.name}" and its deployment records?`)) return;
    try { await api.delete(`/projects/${p._id}`); await load(); }
    catch (e) { setToast(errorMessage(e)); }
  };
  return <>
    <PageHeader eyebrow="YOUR WORKSPACE" title="Projects" description="Organize the applications and services your team releases." action={<button className="primary-button" onClick={openCreate}><Plus size={17}/> Add project</button>}/>
    <Toast message={toast} onClose={() => setToast("")}/>
    <section className="panel list-panel"><div className="list-toolbar"><div className="search-box"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search projects..."/></div><span className="result-count">{filtered.length} projects</span></div>
      {loading ? <div className="loading-card">Loading projects...</div> : filtered.length ? <div className="table-wrap"><table><thead><tr><th>PROJECT</th><th>TECHNOLOGY</th><th>ENVIRONMENT</th><th>STATUS</th><th className="action-col">ACTIONS</th></tr></thead><tbody>{filtered.map(p => <tr key={p._id}><td><strong>{p.name}</strong><small>{p.description || "No description added"}</small></td><td>{p.technology}</td><td>{p.environment}</td><td><StatusBadge status={p.status}/></td><td><div className="row-actions"><button className="icon-button" onClick={() => openEdit(p)} title="Edit"><Edit3 size={16}/></button><button className="icon-button danger-icon" onClick={() => remove(p)} title="Delete"><Trash2 size={16}/></button></div></td></tr>)}</tbody></table></div> : <EmptyState title={search ? "No matching projects" : "No projects yet"} description={search ? "Try a different search term." : "Create your first project to start organizing deployments."} action={!search && <button className="primary-button" onClick={openCreate}><Plus size={16}/> Add project</button>}/>}
    </section>
    {modal && <Modal title={editing ? "Edit project" : "Create project"} onClose={() => setModal(false)}><form className="modal-form" onSubmit={save}>
      <Field label="Project name"><input required maxLength="100" value={form.name} onChange={e => setForm({...form, name:e.target.value})} placeholder="e.g. Customer Portal"/></Field>
      <Field label="Description"><textarea maxLength="500" rows="3" value={form.description} onChange={e => setForm({...form, description:e.target.value})} placeholder="What does this project do?"/></Field>
      <Field label="Technology"><input value={form.technology} maxLength="100" onChange={e => setForm({...form, technology:e.target.value})}/></Field>
      <div className="form-grid"><Field label="Environment"><select value={form.environment} onChange={e => setForm({...form, environment:e.target.value})}><option>Development</option><option>Testing</option><option>Production</option></select></Field><Field label="Status"><select value={form.status} onChange={e => setForm({...form, status:e.target.value})}><option>Active</option><option>On Hold</option><option>Completed</option></select></Field></div>
      <div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setModal(false)}>Cancel</button><button className="primary-button" disabled={busy}>{busy ? "Saving..." : editing ? "Save changes" : "Create project"}</button></div>
    </form></Modal>}
  </>;
}
