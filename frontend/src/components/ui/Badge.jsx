import clsx from "clsx";

const tones = {
  blue: "bg-clinic-50 text-clinic-700 ring-clinic-100",
  green: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  amber: "bg-amber-50 text-amber-700 ring-amber-100",
  rose: "bg-rose-50 text-rose-700 ring-rose-100",
  slate: "bg-slate-100 text-slate-700 ring-slate-200"
};

export default function Badge({ children, tone = "blue", className }) {
  return (
    <span className={clsx("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1", tones[tone], className)}>
      {children}
    </span>
  );
}

export function statusTone(status) {
  if (["paid", "fulfilled", "final", "completed", "delivered", "ready", "signed"].includes(status)) return "green";
  if (["pending", "draft", "requested", "received", "scheduled"].includes(status)) return "amber";
  if (["cancelled", "failed", "no_show"].includes(status)) return "rose";
  return "blue";
}
