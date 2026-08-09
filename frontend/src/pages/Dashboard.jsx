import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { Users, Clock, ArrowUpRight } from "lucide-react";
import { api, CATEGORIES, categoryIcon } from "../api";
import StatCard from "../components/StatCard";
import PriorityBadge from "../components/PriorityBadge";
import StatusBadge from "../components/StatusBadge";

const STATUS_OPTIONS = [
  { id: "all", label: "All statuses" },
  { id: "open", label: "Open" },
  { id: "in_progress", label: "In Progress" },
  { id: "resolved", label: "Resolved" },
];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [issues, setIssues] = useState([]);
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("all");
  const [priority, setPriority] = useState("all");
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([
      api.get("/api/stats"),
      api.get("/api/issues", { params: { status, category, priority } }),
    ])
      .then(([s, i]) => {
        setStats(s.data);
        setIssues(i.data.issues);
      })
      .finally(() => setLoading(false));
  }, [status, category, priority]);

  useEffect(() => {
    load();
  }, [load]);

  async function updateStatus(id, newStatus) {
    setUpdating(id);
    try {
      await api.patch(`/api/issues/${id}/status`, { status: newStatus });
      load();
    } finally {
      setUpdating(null);
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <h1 className="font-display text-3xl font-bold text-ink">Authority Dashboard</h1>
      <p className="text-slate mt-1.5">Triage incoming reports and update their status.</p>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-7">
        <StatCard label="Total issues" value={stats ? stats.total : "—"} accent />
        <StatCard label="Open" value={stats ? stats.open : "—"} />
        <StatCard label="In progress" value={stats ? stats.inProgress : "—"} />
        <StatCard label="Resolved" value={stats ? stats.resolved : "—"} />
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mt-8">
        <Select value={status} onChange={setStatus} options={STATUS_OPTIONS} />
        <Select
          value={category}
          onChange={setCategory}
          options={[{ id: "all", label: "All categories" }, ...CATEGORIES.map((c) => ({ id: c.id, label: c.label }))]}
        />
        <Select
          value={priority}
          onChange={setPriority}
          options={[
            { id: "all", label: "All priorities" },
            { id: "HIGH", label: "High" },
            { id: "MEDIUM", label: "Medium" },
            { id: "LOW", label: "Low" },
          ]}
        />
      </div>

      {/* Table / list */}
      <div className="mt-6 space-y-3">
        {loading ? (
          <p className="text-slate text-sm">Loading…</p>
        ) : issues.length === 0 ? (
          <div className="border border-dashed border-line rounded-xl p-10 text-center text-slate text-sm">
            No issues match these filters.
          </div>
        ) : (
          issues.map((issue) => (
            <div
              key={issue.id}
              className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 bg-white border border-line rounded-xl p-4"
            >
              <div className="w-11 h-11 shrink-0 rounded-lg bg-paper-dim grid place-items-center text-xl">
                {categoryIcon(issue.categoryId)}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <Link to={`/issue/${issue.id}`} className="font-display font-semibold text-ink hover:underline">
                    {issue.title}
                  </Link>
                  <span className="ticket-stamp text-[10px]">{issue.id}</span>
                </div>
                <p className="text-sm text-slate mt-0.5 line-clamp-1">{issue.description}</p>
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <PriorityBadge priority={issue.priority} />
                  <StatusBadge status={issue.status} />
                  <span className="text-xs text-slate inline-flex items-center gap-1">
                    <Users size={12} /> {issue.affectedCount}
                  </span>
                  <span className="text-xs text-slate inline-flex items-center gap-1">
                    <Clock size={12} /> {new Date(issue.createdAt).toLocaleDateString()}
                  </span>
                  <span className="text-xs text-slate">{issue.department}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 sm:shrink-0">
                <select
                  value={issue.status}
                  disabled={updating === issue.id}
                  onChange={(e) => updateStatus(issue.id, e.target.value)}
                  className="text-sm border border-line rounded-lg px-3 py-2 bg-white disabled:opacity-50"
                >
                  <option value="open">Open</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                </select>
                <Link
                  to={`/issue/${issue.id}`}
                  className="p-2 rounded-lg border border-line hover:border-ink transition-colors"
                  aria-label="View details"
                >
                  <ArrowUpRight size={16} />
                </Link>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function Select({ value, onChange, options }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="text-sm border border-line rounded-lg px-3 py-2.5 bg-white"
    >
      {options.map((o) => (
        <option key={o.id} value={o.id}>
          {o.label}
        </option>
      ))}
    </select>
  );
}
