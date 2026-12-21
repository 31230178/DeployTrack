import { useState } from "react";
import { X } from "lucide-react";

export function PageHeader({ eyebrow, title, description, action }) {
  return <div className="page-header"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{action}</div>;
}

export function StatusBadge({ status }) {
  const key = (status || "Pending").toLowerCase().replaceAll(" ", "-");
  return <span className={`status-badge ${key}`}><i/> {status || "Pending"}</span>;
}

export function Modal({ title, onClose, children, wide = false }) {
  return <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && onClose()}>
    <section className={`modal ${wide ? "modal-wide" : ""}`} role="dialog" aria-modal="true" aria-label={title}>
      <div className="modal-head"><h2>{title}</h2><button className="icon-button" onClick={onClose} aria-label="Close"><X size={19}/></button></div>
      {children}
    </section>
  </div>;
}

export function Field({ label, children, hint }) {
  return <label className="field"><span>{label}</span>{children}{hint && <small>{hint}</small>}</label>;
}

export function EmptyState({ title, description, action }) {
  return <div className="empty-state"><div className="empty-icon">↗</div><h3>{title}</h3><p>{description}</p>{action}</div>;
}

export function Toast({ message, type = "error", onClose }) {
  if (!message) return null;
  return <div className={`toast ${type}`} role="alert">{message}<button onClick={onClose}>×</button></div>;
}
