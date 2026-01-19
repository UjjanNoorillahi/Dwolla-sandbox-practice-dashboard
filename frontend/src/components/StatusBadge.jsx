const statusStyles = {
  verified: "bg-emerald-100 text-emerald-700",
  unverified: "bg-amber-100 text-amber-700",
  document: "bg-purple-100 text-purple-700",
  retry: "bg-rose-100 text-rose-700",
  suspended: "bg-slate-200 text-slate-700",
  pending: "bg-blue-100 text-blue-700",
  failed: "bg-rose-100 text-rose-700",
  processed: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-slate-200 text-slate-700",
};

export default function StatusBadge({ value }) {
  const normalized = value ? value.toLowerCase() : "unverified";
  const style = statusStyles[normalized] || "bg-slate-100 text-slate-700";
  return (
    <span className={`rounded-full px-2 py-1 text-xs font-semibold ${style}`}>
      {normalized}
    </span>
  );
}

