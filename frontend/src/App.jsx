import { useEffect, useState } from "react";
import * as api from "./services/api";
import { createDemo, filterJobs, stages } from "./pipeline";
import JobForm from "./components/JobForm";
import StatsBoard from "./components/StatsBoard";
import Auth from "./components/Auth";
import "./App.css";

function savedUser() {
  try {
    const user = JSON.parse(localStorage.getItem("user"));
    return user?.token ? user : null;
  } catch {
    return null;
  }
}

export default function App() {
  const [user, setUser] = useState(savedUser);
  const [demo, setDemo] = useState(false);
  const [generation, setGeneration] = useState(0);

  function leave() {
    if (demo) return setDemo(false);
    localStorage.removeItem("user");
    setUser(null);
  }

  if (!user && !demo) {
    return <Auth onDemo={() => setDemo(true)} onAuth={data => {
      localStorage.setItem("user", JSON.stringify(data));
      setUser(data);
    }} />;
  }

  return <Dashboard key={generation} user={user} demo={demo} onExit={leave}
    onReset={() => setGeneration(value => value + 1)} />;
}

function Dashboard({ user, demo, onExit, onReset }) {
  const [source] = useState(() => demo ? createDemo() : api);
  const [jobs, setJobs] = useState(null);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [query, setQuery] = useState("");
  const [stage, setStage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    source.fetchJobs().then(data => {
      if (active) setJobs(data);
    }).catch(err => {
      if (!active) return;
      setError(err.response?.status === 401
        ? "Session expired. Log out and sign in again."
        : "Could not load your applications. Check your connection and try again.");
    });
    return () => { active = false; };
  }, [source, retry]);

  async function save(action) {
    setBusy(true);
    setError("");
    try {
      await action();
      return true;
    } catch (err) {
      setError(err.response?.status === 401
        ? "Session expired. Log out and sign in again."
        : "Could not save that change. Please try again.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  function resetFilters() { setQuery(""); setStage(""); }

  const add = fields => save(async () => {
    const created = await source.createJob(fields);
    setJobs(prev => [created, ...prev]);
    resetFilters();
  });

  const change = (id, status) => save(async () => {
    const updated = await source.updateJob(id, { status });
    setJobs(prev => prev.map(job => job._id === id ? updated : job));
  });

  function remove(job) {
    if (!window.confirm("Remove the application at " + job.companyName + "?")) return;
    save(async () => {
      await source.deleteJob(job._id);
      setJobs(prev => prev.filter(item => item._id !== job._id));
    });
  }

  const shown = filterJobs(jobs ?? [], query, stage);
  return (
    <main className="app-container">
      <div className="top-bar">
        <strong>{demo ? "Demo workspace" : "Hi, " + user.name}</strong>
        {demo && <span>Sample data resets on refresh.</span>}
        {demo && <button className="link" onClick={onReset}>Reset demo</button>}
        <button className="secondary" onClick={onExit}>{demo ? "Exit demo" : "Log out"}</button>
      </div>
      <h1>Application Tracker</h1>
      {error && <p className="error-text" role="alert">{error}</p>}
      {!jobs && (error
        ? <button onClick={() => { setError(""); setRetry(n => n + 1); }}>Try again</button>
        : <p role="status">Loading applications…</p>)}
      {jobs && <>
        <StatsBoard jobs={jobs} demo={demo} stage={stage} onSelect={setStage} />
        <JobForm onAdd={add} busy={busy} />
        <section aria-label="Applications">
          <div className="toolbar">
            <h2 aria-live="polite">Applications <small>{shown.length} of {jobs.length}</small></h2>
            <input type="search" placeholder="Search company or role" aria-label="Search company or role"
              value={query} onChange={e => setQuery(e.target.value)} />
            {(query || stage) && <button className="link" onClick={resetFilters}>Clear filters</button>}
          </div>
          {!shown.length && <p>{jobs.length ? "No matching applications." : "Add your first application above."}</p>}
          {shown.map(job => (
            <article key={job._id}>
              <div className="job-info"><h3>{job.companyName}</h3><p>{job.role}</p></div>
              <select className={"status-" + job.status} aria-label={"Stage for " + job.companyName}
                disabled={busy} value={job.status} onChange={e => change(job._id, e.target.value)}>
                {stages.map(name => <option key={name}>{name}</option>)}
              </select>
              <button className="delete" disabled={busy} aria-label={"Remove " + job.companyName}
                onClick={() => remove(job)}>Remove</button>
            </article>
          ))}
        </section>
      </>}
    </main>
  );
}
