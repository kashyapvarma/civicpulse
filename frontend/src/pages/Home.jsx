import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, MapPinned, Sparkles, Users2, Building2 } from "lucide-react";
import { api } from "../api";
import StatCard from "../components/StatCard";
import IssueCard from "../components/IssueCard";
import MapView from "../components/MapView";

export default function Home() {
  const [stats, setStats] = useState(null);
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get("/api/stats"), api.get("/api/issues")])
      .then(([s, i]) => {
        setStats(s.data);
        setIssues(i.data.issues);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="bg-ink text-paper">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-widest text-amber bg-amber/10 border border-amber/30 rounded-full px-3 py-1">
              <Sparkles size={12} /> AI-assisted civic reporting
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-bold mt-5 leading-[1.08]">
              See a problem.
              <br />
              Report it. Track it.
              <br />
              <span className="text-amber">Get it fixed.</span>
            </h1>
            <p className="text-paper/70 mt-5 max-w-md leading-relaxed">
              CivicPulse turns a photo and a sentence into a structured, prioritized
              report your local authority can act on — and lets your whole street
              back it, so the loudest issues get fixed first.
            </p>
            <div className="flex flex-wrap gap-3 mt-7">
              <Link
                to="/report"
                className="inline-flex items-center gap-2 bg-amber text-ink font-semibold px-5 py-3 rounded-lg hover:bg-amber-dark transition-colors"
              >
                <MapPinned size={18} /> Report an Issue
              </Link>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 border border-paper/25 text-paper font-semibold px-5 py-3 rounded-lg hover:bg-white/5 transition-colors"
              >
                <Building2 size={18} /> Authority Dashboard
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <StatCard label="Total reports" value={stats ? stats.total : "—"} accent />
            <StatCard label="Open" value={stats ? stats.open : "—"} />
            <StatCard label="In progress" value={stats ? stats.inProgress : "—"} />
            <StatCard label="Resolved" value={stats ? stats.resolved : "—"} />
          </div>
        </div>
      </section>

      {/* Map */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-ink">Community Map</h2>
            <p className="text-slate text-sm mt-1">
              Red = high priority · Amber = medium · Green = resolved or low priority
            </p>
          </div>
        </div>
        <MapView issues={issues} />
      </section>

      {/* Recent issues */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-14 sm:pb-20">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-2xl font-bold text-ink">Recent reports</h2>
          <Link to="/dashboard" className="text-sm font-semibold text-amber-dark inline-flex items-center gap-1">
            View all <ArrowRight size={14} />
          </Link>
        </div>

        {loading ? (
          <p className="text-slate text-sm">Loading reports…</p>
        ) : issues.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid sm:grid-cols-2 gap-3 sm:gap-4">
            {issues.slice(0, 6).map((issue) => (
              <IssueCard key={issue.id} issue={issue} />
            ))}
          </div>
        )}
      </section>

      {/* How it works */}
      <section className="bg-paper-dim border-t border-line">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
          <h2 className="font-display text-2xl font-bold text-ink mb-8">How it works</h2>
          <div className="grid sm:grid-cols-3 gap-6">
            <HowStep
              icon={<MapPinned size={20} />}
              title="Snap & describe"
              body="Take a photo, add your location, and describe the issue in your own words."
            />
            <HowStep
              icon={<Sparkles size={20} />}
              title="AI classifies it"
              body="CivicPulse analyzes the report, assigns a category, priority, and the right department."
            />
            <HowStep
              icon={<Users2 size={20} />}
              title="Neighbours back it"
              body="Others nearby confirm they're affected too — priority rises with real community weight."
            />
          </div>
        </div>
      </section>
    </div>
  );
}

function HowStep({ icon, title, body }) {
  return (
    <div className="bg-white rounded-xl border border-line p-5">
      <div className="w-10 h-10 rounded-lg bg-ink text-amber grid place-items-center mb-3">{icon}</div>
      <h3 className="font-display font-semibold text-ink">{title}</h3>
      <p className="text-sm text-slate mt-1.5 leading-relaxed">{body}</p>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="border border-dashed border-line rounded-xl p-10 text-center">
      <p className="font-display font-semibold text-ink">No reports yet</p>
      <p className="text-sm text-slate mt-1">Be the first to report an issue in your locality.</p>
      <Link
        to="/report"
        className="inline-flex items-center gap-2 mt-4 bg-ink text-paper font-semibold px-4 py-2.5 rounded-lg text-sm"
      >
        <MapPinned size={16} /> Report an Issue
      </Link>
    </div>
  );
}
