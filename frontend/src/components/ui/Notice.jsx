import clsx from "clsx";

export default function Notice({ children, tone = "blue" }) {
  const tones = {
    blue: "border-clinic-100 bg-clinic-50 text-clinic-900",
    rose: "border-rose-100 bg-rose-50 text-rose-900",
    green: "border-emerald-100 bg-emerald-50 text-emerald-900"
  };
  return <div className={clsx("rounded-lg border px-4 py-3 text-sm", tones[tone])}>{children}</div>;
}
