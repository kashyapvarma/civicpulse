import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Users, MapPin, ArrowLeft, ThumbsUp, CheckCircle2 } from "lucide-react";
import { api, getClientId, categoryIcon } from "../api";
import PriorityBadge from "../components/PriorityBadge";
import StatusBadge from "../components/StatusBadge";
import MapView from "../components/MapView";

export default function IssueDetail() {
  const { id } = useParams();
  const [issue, setIssue] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState(false);
  const [voted, setVoted] = useState(false);

  function load() {
    setLoading(true);
    api
      .get(`/api/issues/${id}`)
      .then((res) => {
        setIssue(res.data.issue);
        setHistory(res.data.history);
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function markAffected() {
    setVoting(true);
    try {
      const res = await api.post(`/api/issues/${id}/affected`, { clientId: getClientId() });
      setIssue(res.data.issue);
      setVoted(true);
    } finally {
      setVoting(false);
    }
  }

  if (loading) return <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14 text-slate text-sm">Loading…</div>;
  if (!issue) return <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14 text-slate text-sm">Issue not found.</div>;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-14">
      <Link to="/dashboard" className="inline-flex items-center gap-1.5 text-sm text-slate hover:text-ink mb-5">
        <ArrowLeft size={15} /> Back
      </Link>

      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-2xl">{categoryIcon(issue.categoryId)}</span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink">{issue.title}</h1>
          </div>
          <span className="ticket-stamp text-xs mt-2 inline-block">{issue.id}</span>
        </div>
        <div className="flex gap-2">
          <PriorityBadge priority={issue.priority} size="lg" />
          <StatusBadge status={issue.status} />
        </div>
      </div>

      {issue.photoUrl && (
        <div className="mt-6 rounded-xl overflow-hidden border border-line max-h-96">
          <img src={`http://localhost:4000${issue.photoUrl}`} alt="" className="w-full h-full object-cover" />
        </div>
      )}

      <p className="text-ink mt-6 leading-relaxed">{issue.description}</p>

      <div className="grid sm:grid-cols-2 gap-3 mt-6">
        <InfoBox label="Category" value={issue.category} />
        <InfoBox label="Department" value={issue.department} />
        <InfoBox label="Suggested action" value={issue.suggestedAction} />
        <InfoBox label="Reported by" value={issue.reporterName || "Anonymous"} />
      </div>

      {issue.lat && issue.lng && (
        <div className="mt-6">
          <MapView issues={[issue]} height="260px" center={[issue.lat, issue.lng]} />
          {issue.address && (
            <p className="text-sm text-slate mt-2 inline-flex items-center gap-1.5">
              <MapPin size={14} /> {issue.address}
            </p>
          )}
        </div>
      )}

      {/* Community validation */}
      <div className="mt-8 bg-paper-dim rounded-xl p-5 flex items-center justify-between gap-4 flex-wrap">
        <div>
          <div className="font-display font-semibold text-ink flex items-center gap-2">
            <Users size={18} /> {issue.affectedCount} {issue.affectedCount === 1 ? "person" : "people"} affected
          </div>
          <p className="text-sm text-slate mt-1">Live nearby and dealing with this too? Add your voice.</p>
        </div>
        <button
          onClick={markAffected}
          disabled={voting || voted}
          className="inline-flex items-center gap-2 bg-ink text-paper font-semibold px-4 py-2.5 rounded-lg text-sm hover:bg-ink-light transition-colors disabled:opacity-60"
        >
          {voted ? <CheckCircle2 size={16} /> : <ThumbsUp size={16} />}
          {voted ? "You're counted" : "I'm affected too"}
        </button>
      </div>

      {/* Timeline */}
      {history.length > 0 && (
        <div className="mt-8">
          <h2 className="font-display font-semibold text-ink mb-3">Status timeline</h2>
          <ol className="space-y-3">
            {history.map((h, idx) => (
              <li key={idx} className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-amber mt-1.5 shrink-0" />
                <div>
                  <div className="text-sm font-medium text-ink capitalize">{h.status.replace("_", " ")}</div>
                  <div className="text-xs text-slate">{new Date(h.created_at).toLocaleString()}</div>
                  {h.note && <div className="text-xs text-slate mt-0.5">{h.note}</div>}
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}

function InfoBox({ label, value }) {
  return (
    <div className="bg-white border border-line rounded-lg px-4 py-3">
      <div className="text-xs text-slate uppercase tracking-wide">{label}</div>
      <div className="text-sm font-medium text-ink mt-0.5">{value}</div>
    </div>
  );
}
