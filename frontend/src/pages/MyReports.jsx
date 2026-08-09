import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MapPinned } from "lucide-react";
import { api, getClientId } from "../api";
import IssueCard from "../components/IssueCard";

export default function MyReports() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/api/issues", { params: { clientId: getClientId() } })
      .then((res) => setIssues(res.data.issues))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-ink">My Reports</h1>
          <p className="text-slate mt-1.5">Reports you've submitted from this device.</p>
        </div>
        <Link
          to="/report"
          className="hidden sm:inline-flex items-center gap-2 bg-amber text-ink font-semibold text-sm px-4 py-2.5 rounded-lg hover:bg-amber-dark transition-colors shrink-0"
        >
          <MapPinned size={16} /> New Report
        </Link>
      </div>

      <div className="mt-7 space-y-3">
        {loading ? (
          <p className="text-slate text-sm">Loading…</p>
        ) : issues.length === 0 ? (
          <div className="border border-dashed border-line rounded-xl p-10 text-center">
            <p className="font-display font-semibold text-ink">No reports yet</p>
            <p className="text-sm text-slate mt-1">Reports you submit will show up here for tracking.</p>
            <Link
              to="/report"
              className="inline-flex items-center gap-2 mt-4 bg-ink text-paper font-semibold px-4 py-2.5 rounded-lg text-sm"
            >
              <MapPinned size={16} /> Report an Issue
            </Link>
          </div>
        ) : (
          issues.map((issue) => <IssueCard key={issue.id} issue={issue} />)
        )}
      </div>
    </div>
  );
}
