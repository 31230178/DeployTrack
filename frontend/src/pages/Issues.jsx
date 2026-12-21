import { useEffect, useMemo, useState } from "react";
import { Plus, Search, Trash2 } from "lucide-react";
import api, { errorMessage } from "../api";
import { EmptyState, Field, Modal, PageHeader, StatusBadge, Toast } from "../components/UI";

const blank = { deployment: "", title: "", description: "", priority: "Medium" };

export default function Issues() {
  const [items,setItems] = useState([]);
  const [deployments,setDeployments] = useState([]);
  const [loading,setLoading] = useState(true);
  const [search,setSearch] = useState("");
  const [modal,setModal] = useState(false);
  const [form,setForm] = useState(blank);
  const [busy,setBusy] = useState(false);
  const [toast,setToast] = useState("");
  const load = async () => {
    try { const [i,d] = await Promise.all([api.get("/issues"),api.get("/deployments")]); setItems(i.data); setDeployments(d.data); }
    catch(e) { setToast(errorMessage(e)); }
    finally { setLoading(false); }
  };
  useEffect(()=>{load();},[]);
  const filtered = useMemo(()=>items.filter(i=>`${i.title} ${i.priority} ${i.status}`.toLowerCase().includes(search.toLowerCase())),[items,search]);
  const create = async e => {
    e.preventDefault(); setBusy(true);
    try { await api.post("/issues",form); setModal(false); setForm(blank); await load(); }
    catch(e) { setToast(errorMessage(e)); }
    finally { setBusy(false); }
  };
  const changeStatus = async (id,status) => {
    try { await api.put(`/issues/${id}`,{status}); await load(); }
    catch(e) { setToast(errorMessage(e)); }
  };
  const remove = async i => {
    if(!window.confirm(`Delete issue "${i.title}"?`)) return;
    try { await api.delete(`/issues/${i._id}`); await load(); }
    catch(e) { setToast(errorMessage(e)); }
  };
  return <>
    <PageHeader eyebrow="QUALITY & RELIABILITY" title="Issues" description="Record deployment problems, set priorities and track resolution." action={<button className="primary-button" disabled={!deployments.length} onClick={()=>{setForm({...blank,deployment:deployments[0]?._id||""});setModal(true);}}><Plus size={17}/> Report issue</button>}/>
    <Toast message={toast} onClose={()=>setToast("")}/>
    <section className="panel list-panel"><div className="list-toolbar"><div className="search-box"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search issues..."/></div><span className="result-count">{filtered.length} issues</span></div>
      {loading ? <div className="loading-card">Loading issues...</div> : filtered.length ? <div className="table-wrap"><table><thead><tr><th>ISSUE</th><th>DEPLOYMENT</th><th>PRIORITY</th><th>STATUS</th><th>UPDATE STATUS</th><th>ACTIONS</th></tr></thead><tbody>{filtered.map(i=><tr key={i._id}><td><strong>{i.title}</strong><small>{i.description}</small></td><td>{i.deployment?.version || "—"}</td><td><span className={`priority ${i.priority.toLowerCase()}`}>{i.priority}</span></td><td><StatusBadge status={i.status}/></td><td><select className="table-select" value={i.status} onChange={e=>changeStatus(i._id,e.target.value)}><option>Open</option><option>In Progress</option><option>Resolved</option></select></td><td><button className="icon-button danger-icon" onClick={()=>remove(i)} title="Delete"><Trash2 size={16}/></button></td></tr>)}</tbody></table></div> : <EmptyState title="No issues reported" description={deployments.length ? "Report an issue to keep track of release problems." : "Create a deployment first, then report any related issues."} action={deployments.length>0 && <button className="primary-button" onClick={()=>{setForm({...blank,deployment:deployments[0]._id});setModal(true);}}><Plus size={16}/> Report issue</button>}/>}
    </section>
    {modal && <Modal title="Report deployment issue" onClose={()=>setModal(false)}><form className="modal-form" onSubmit={create}>
      <Field label="Related deployment"><select required value={form.deployment} onChange={e=>setForm({...form,deployment:e.target.value})}><option value="">Select deployment</option>{deployments.map(d=><option key={d._id} value={d._id}>{d.project?.name || "Project"} · {d.version}</option>)}</select></Field>
      <Field label="Issue title"><input required maxLength="120" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="Briefly describe the issue"/></Field>
      <Field label="Description"><textarea required rows="4" maxLength="1000" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="What happened?"/></Field>
      <Field label="Priority"><select value={form.priority} onChange={e=>setForm({...form,priority:e.target.value})}><option>Low</option><option>Medium</option><option>High</option><option>Critical</option></select></Field>
      <div className="modal-actions"><button type="button" className="secondary-button" onClick={()=>setModal(false)}>Cancel</button><button className="primary-button" disabled={busy}>{busy?"Saving...":"Create issue"}</button></div>
    </form></Modal>}
  </>;
}
