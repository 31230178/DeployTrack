import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Activity, ArrowRight, Eye, EyeOff, LockKeyhole, Mail, UserRound } from "lucide-react";
import api, { errorMessage } from "../api";

export default function Auth({ mode, onAuth }) {
  const register = mode === "register";
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const update = e => setForm({ ...form, [e.target.name]: e.target.value });
  const submit = async e => {
    e.preventDefault();
    setError("");
    if (register && form.name.trim().length < 2) return setError("Please enter your name (at least 2 characters).");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return setError("Please enter a valid email address.");
    if (form.password.length < 8) return setError("Password must contain at least 8 characters.");
    setLoading(true);
    try {
      const { data } = await api.post(`/auth/${register ? "register" : "login"}`, form);
      localStorage.setItem("deploytrack_token", data.token);
      localStorage.setItem("deploytrack_user", JSON.stringify(data.user));
      onAuth(data.user);
      navigate("/");
    } catch (err) { setError(errorMessage(err)); }
    finally { setLoading(false); }
  };

  return <div className="auth-page">
    <div className="auth-left">
      <div className="auth-brand"><div className="brand-mark"><Activity size={20}/></div>Deploy<span>Track</span></div>
      <div className="auth-hero"><div className="hero-pill"><span/> RELEASE OPERATIONS, SIMPLIFIED</div><h1>Ship with<br/><em>confidence.</em></h1><p>One clear view of your projects, deployments and release health. Keep every release moving forward.</p>
        <div className="hero-metrics"><div><strong>01</strong><span>Manage projects</span></div><div><strong>02</strong><span>Track releases</span></div><div><strong>03</strong><span>Resolve issues</span></div></div>
      </div>
      <div className="auth-copyright">© {new Date().getFullYear()} DeployTrack. Built for better releases.</div>
    </div>
    <div className="auth-right">
      <div className="auth-form-wrap">
        <div className="auth-kicker">{register ? "GET STARTED" : "WELCOME BACK"}</div>
        <h2>{register ? "Create your account" : "Sign in to your workspace"}</h2>
        <p className="auth-subtitle">{register ? "Set up your workspace and start tracking releases." : "Enter your details to access your deployment workspace."}</p>
        <form onSubmit={submit} className="auth-form">
          {register && <label className="input-wrap"><UserRound size={18}/><input name="name" value={form.name} onChange={update} placeholder="Full name" maxLength="60" required/></label>}
          <label className="input-wrap"><Mail size={18}/><input name="email" type="email" value={form.email} onChange={update} placeholder="Email address" required/></label>
          <label className="input-wrap"><LockKeyhole size={18}/><input name="password" type={showPassword ? "text" : "password"} value={form.password} onChange={update} placeholder="Password (8+ characters)" minLength="8" required/><button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></label>
          {error && <div className="form-error">{error}</div>}
          <button className="primary-button auth-submit" disabled={loading}>{loading ? "Please wait..." : register ? "Create account" : "Sign in"} <ArrowRight size={17}/></button>
        </form>
        <div className="auth-switch">{register ? "Already have an account?" : "New to DeployTrack?"} <Link to={register ? "/login" : "/register"}>{register ? "Sign in" : "Create an account"}</Link></div>
        <div className="auth-security"><LockKeyhole size={14}/> Your workspace is protected with secure authentication.</div>
      </div>
    </div>
  </div>;
}
