import { useEffect, useState } from "react";
import { Navigate, NavLink, Route, Routes, useNavigate } from "react-router-dom";
import { Activity, AlertTriangle, Boxes, ChevronDown, CircleHelp, LayoutDashboard, LogOut, Menu, Rocket, Settings, ShieldCheck, X } from "lucide-react";
import api, { errorMessage } from "./api";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import Deployments from "./pages/Deployments";
import Issues from "./pages/Issues";

function readUser() {
  try { return JSON.parse(localStorage.getItem("deploytrack_user") || "null"); } catch { return null; }
}

function ProtectedLayout({ user, onLogout }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const nav = [
    { to: "/", label: "Overview", icon: LayoutDashboard, end: true },
    { to: "/projects", label: "Projects", icon: Boxes },
    { to: "/deployments", label: "Deployments", icon: Rocket },
    { to: "/issues", label: "Issues", icon: AlertTriangle }
  ];
  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
      <div className="brand"><div className="brand-mark"><Activity size={20}/></div><span>Deploy<span className="brand-accent">Track</span></span><button className="mobile-close icon-button" onClick={() => setMobileOpen(false)}><X size={18}/></button></div>
      <div className="workspace-label">WORKSPACE</div>
      <nav className="side-nav">
        {nav.map(item => <NavLink key={item.to} to={item.to} end={item.end} onClick={() => setMobileOpen(false)} className={({isActive}) => `nav-link ${isActive ? "active" : ""}`}><item.icon size={18}/><span>{item.label}</span></NavLink>)}
      </nav>
      <div className="sidebar-bottom">
        <div className="help-card"><div className="help-icon"><CircleHelp size={17}/></div><strong>Need a hand?</strong><p>Keep your releases organized and your team aligned.</p></div>
        <div className="side-footer"><ShieldCheck size={16}/><span>Secure workspace</span></div>
      </div>
    </aside>
    {mobileOpen && <button className="mobile-scrim" onClick={() => setMobileOpen(false)} aria-label="Close navigation"/>}
    <main className="main-area">
      <header className="topbar">
        <button className="icon-button mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu size={20}/></button>
        <div className="breadcrumb">Workspace <span>/</span> <b>Management</b></div>
        <div className="topbar-user"><div className="avatar">{user?.name?.[0]?.toUpperCase() || "U"}</div><div className="user-meta"><strong>{user?.name || "User"}</strong><span>Workspace member</span></div><ChevronDown size={16} className="muted-icon"/></div>
      </header>
      <div className="page-content">
        <Routes>
          <Route path="/" element={<Dashboard/>}/>
          <Route path="/projects" element={<Projects/>}/>
          <Route path="/deployments" element={<Deployments/>}/>
          <Route path="/issues" element={<Issues/>}/>
          <Route path="*" element={<Navigate to="/" replace/>}/>
        </Routes>
      </div>
    </main>
  </div>;
}

export default function App() {
  const [user, setUser] = useState(null);

useEffect(() => {
  localStorage.removeItem("deploytrack_token");
  localStorage.removeItem("deploytrack_user");
  setUser(null);
}, []);
  const [checking, setChecking] = useState(Boolean(localStorage.getItem("deploytrack_token")));
  const navigate = useNavigate();

  useEffect(() => {
    if (!localStorage.getItem("deploytrack_token")) { setChecking(false); return; }
    api.get("/auth/me").then(({data}) => {
      setUser(data.user);
      localStorage.setItem("deploytrack_user", JSON.stringify(data.user));
    }).catch(() => {
      localStorage.removeItem("deploytrack_token");
      localStorage.removeItem("deploytrack_user");
      setUser(null);
    }).finally(() => setChecking(false));
  }, []);

  const logout = () => {
    localStorage.removeItem("deploytrack_token");
    localStorage.removeItem("deploytrack_user");
    setUser(null);
    navigate("/login");
  };

  if (checking) return <div className="loading-screen"><div className="loader"/><span>Preparing your workspace...</span></div>;

  return <Routes>
    <Route path="/login" element={user ? <Navigate to="/" replace/> : <Auth mode="login" onAuth={setUser}/>}/>
    <Route path="/register" element={user ? <Navigate to="/" replace/> : <Auth mode="register" onAuth={setUser}/>}/>
    <Route path="/*" element={user ? <ProtectedLayout user={user} onLogout={logout}/> : <Navigate to="/login" replace/>}/>
  </Routes>;
}
