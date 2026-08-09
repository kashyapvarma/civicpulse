import { useState } from "react";
import { NavLink } from "react-router-dom";
import { Activity, Menu, X, MapPinned } from "lucide-react";

const links = [
  { to: "/", label: "Home", end: true },
  { to: "/report", label: "Report an Issue" },
  { to: "/my-reports", label: "My Reports" },
  { to: "/dashboard", label: "Authority Dashboard" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-ink text-paper">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          <NavLink to="/" className="flex items-center gap-2 font-display font-bold text-lg tracking-tight">
            <span className="grid place-items-center w-8 h-8 rounded-lg bg-amber text-ink">
              <Activity size={18} strokeWidth={2.5} />
            </span>
            CivicPulse
          </NavLink>

          <nav className="hidden md:flex items-center gap-1">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive ? "bg-white/10 text-amber" : "text-paper/80 hover:text-paper hover:bg-white/5"
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>

          <NavLink
            to="/report"
            className="hidden md:inline-flex items-center gap-1.5 bg-amber text-ink font-semibold text-sm px-4 py-2 rounded-md hover:bg-amber-dark transition-colors"
          >
            <MapPinned size={16} /> Report Now
          </NavLink>

          <button
            className="md:hidden p-2 -mr-2 text-paper"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={open}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="md:hidden border-t border-white/10 bg-ink px-4 pb-4 pt-2 flex flex-col gap-1">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `px-3 py-2.5 rounded-md text-sm font-medium ${
                  isActive ? "bg-white/10 text-amber" : "text-paper/80"
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
          <NavLink
            to="/report"
            onClick={() => setOpen(false)}
            className="mt-2 inline-flex items-center justify-center gap-1.5 bg-amber text-ink font-semibold text-sm px-4 py-2.5 rounded-md"
          >
            <MapPinned size={16} /> Report Now
          </NavLink>
        </nav>
      )}
    </header>
  );
}
