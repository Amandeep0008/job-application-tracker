import { useEffect, useState } from "react";
import { fetchStats } from "../services/api";
import { stages, totals } from "../pipeline";

export default function StatsBoard({ jobs, demo, stage, onSelect }) {
  const [result, setResult] = useState(null);
  useEffect(() => {
    if (demo) return;
    let active = true;
    fetchStats().then(counts => {
      if (active) setResult({ jobs, counts });
    }).catch(() => { /* The loaded job list still provides accurate counts. */ });
    return () => { active = false; };
  }, [jobs, demo]);

  const counts = result?.jobs === jobs ? result.counts : totals(jobs);
  return <div className="stages" role="group" aria-label="Filter applications by stage">
    {stages.map(name => (
      <button key={name} aria-pressed={stage === name} onClick={() => onSelect(stage === name ? "" : name)}>
        <span className={"dot status-" + name} />{name}
        <strong>{counts.find(stat => stat._id === name)?.count ?? 0}</strong>
      </button>
    ))}
  </div>;
}
