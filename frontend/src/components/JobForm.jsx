import { useState } from "react";
import { stages } from "../pipeline";

export default function JobForm({ onAdd, busy }) {
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("Applied");

  async function submit(e) {
    e.preventDefault();
    if (!company.trim() || !role.trim() || busy) return;
    if (await onAdd({ companyName: company.trim(), role: role.trim(), status })) {
      setCompany("");
      setRole("");
      setStatus("Applied");
    }
  }

  return <form className="job-form" onSubmit={submit}>
    <label>Company<input required maxLength={120} value={company} placeholder="Company name"
      onChange={e => setCompany(e.target.value)} disabled={busy} /></label>
    <label>Role<input required maxLength={120} value={role} placeholder="Job title"
      onChange={e => setRole(e.target.value)} disabled={busy} /></label>
    <label>Stage<select value={status} onChange={e => setStatus(e.target.value)} disabled={busy}>
      {stages.map(name => <option key={name}>{name}</option>)}
    </select></label>
    <button disabled={busy || !company.trim() || !role.trim()}>Add application</button>
  </form>;
}
