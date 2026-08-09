const config = {
  open: { label: "Open", cls: "bg-red-bg text-red" },
  in_progress: { label: "In Progress", cls: "bg-yellow-bg text-[#8a6100]" },
  resolved: { label: "Resolved", cls: "bg-green-bg text-green" },
};

export default function StatusBadge({ status }) {
  const c = config[status] || config.open;
  return (
    <span className={`inline-block px-2.5 py-1 rounded-md text-xs font-semibold ${c.cls}`}>
      {c.label}
    </span>
  );
}
