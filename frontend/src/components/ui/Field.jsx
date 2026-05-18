import clsx from "clsx";
import { forwardRef } from "react";

export function Field({ label, error, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-slate-700">{label}</span>
      {children}
      {error && <span className="mt-1 block text-sm text-rose-600">{error}</span>}
    </label>
  );
}

export function inputClass(error) {
  return clsx(
    "min-h-10 w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-clinic-500 focus:ring-2 focus:ring-clinic-100",
    error ? "border-rose-300" : "border-slate-200"
  );
}

export const Input = forwardRef(function Input({ error, ...props }, ref) {
  return <input ref={ref} className={inputClass(error)} {...props} />;
});

export const Select = forwardRef(function Select({ error, children, ...props }, ref) {
  return (
    <select ref={ref} className={inputClass(error)} {...props}>
      {children}
    </select>
  );
});

export const Textarea = forwardRef(function Textarea({ error, ...props }, ref) {
  return <textarea ref={ref} className={clsx(inputClass(error), "min-h-24 resize-y")} {...props} />;
});
