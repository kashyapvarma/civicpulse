import { Link } from "react-router-dom";
import { Users, Clock } from "lucide-react";
import PriorityBadge from "./PriorityBadge";
import StatusBadge from "./StatusBadge";
import { categoryIcon } from "../api";

function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export default function IssueCard({ issue }) {
  return (
    <Link
      to={`/issue/${issue.id}`}
      className="group flex gap-3 sm:gap-4 rounded-xl border border-line bg-white p-3 sm:p-4 hover:border-ink/30 hover:shadow-sm transition-all"
    >
      <div className="shrink-0 w-20 h-20 sm:w-24 sm:h-24 rounded-lg bg-paper-dim overflow-hidden grid place-items-center text-3xl">
        {issue.photoUrl ? (
          <img src={`http://localhost:4000${issue.photoUrl}`} alt="" className="w-full h-full object-cover" />
        ) : (
          categoryIcon(issue.categoryId)
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display font-semibold text-ink truncate group-hover:text-ink-light">
            {issue.title}
          </h3>
          <span className="ticket-stamp text-[10px] shrink-0 hidden sm:inline-block">{issue.id}</span>
        </div>
        <p className="text-sm text-slate mt-0.5 line-clamp-2">{issue.description}</p>

        <div className="flex flex-wrap items-center gap-2 mt-2.5">
          <PriorityBadge priority={issue.priority} />
          <StatusBadge status={issue.status} />
          <span className="inline-flex items-center gap-1 text-xs text-slate">
            <Users size={13} /> {issue.affectedCount} affected
          </span>
          <span className="inline-flex items-center gap-1 text-xs text-slate">
            <Clock size={13} /> {timeAgo(issue.createdAt)}
          </span>
        </div>
      </div>
    </Link>
  );
}
