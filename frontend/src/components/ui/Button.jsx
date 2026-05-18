import { Loader2 } from "lucide-react";
import clsx from "clsx";

const variants = {
  primary: "bg-clinic-600 text-white hover:bg-clinic-700 focus:ring-clinic-500",
  secondary: "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50 focus:ring-clinic-500",
  subtle: "bg-clinic-50 text-clinic-700 hover:bg-clinic-100 focus:ring-clinic-500",
  danger: "bg-rose-600 text-white hover:bg-rose-700 focus:ring-rose-500"
};

export default function Button({
  children,
  variant = "primary",
  className,
  loading = false,
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      className={clsx(
        "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60",
        variants[variant],
        className
      )}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}
