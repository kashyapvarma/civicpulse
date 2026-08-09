const styles = {
  HIGH: "bg-red-bg text-red border border-red/30",
  MEDIUM: "bg-yellow-bg text-[#8a6100] border border-yellow/40",
  LOW: "bg-green-bg text-green border border-green/30",
};

const dot = {
  HIGH: "bg-red",
  MEDIUM: "bg-yellow",
  LOW: "bg-green",
};

export default function PriorityBadge({ priority = "LOW", size = "sm" }) {
  const pad = size === "lg" ? "px-3 py-1.5 text-sm" : "px-2 py-1 text-xs";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold font-mono uppercase tracking-wide ${pad} ${
        styles[priority] || styles.LOW
      }`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dot[priority] || dot.LOW}`} />
      {priority}
    </span>
  );
}
