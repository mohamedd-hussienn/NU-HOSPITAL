// import { useMutation } from "@tanstack/react-query";
// import { Link, useLocation, useNavigate } from "react-router-dom";
// import { useForm } from "react-hook-form";

// import { getMe, login } from "../../api/auth";
// import Button from "../../components/ui/Button";
// import { Field, Input } from "../../components/ui/Field";
// import Notice from "../../components/ui/Notice";
// import { useAuthStore } from "../../store/authStore";
// import { apiErrorMessage } from "../../utils/api";
// import { dashboardPath } from "../../utils/roles";
// import AuthShell from "./AuthShell";

// export default function Login() {
//   const navigate = useNavigate();
//   const location = useLocation();
//   const setSession = useAuthStore((state) => state.setSession);
//   const { register, handleSubmit, formState } = useForm({
//     defaultValues: { username: "", password: "" }
//   });

//   const mutation = useMutation({
//     mutationFn: async (values) => {
//       const tokens = await login(values);
//       setSession({ access: tokens.access, refresh: tokens.refresh });
//       const user = await getMe();
//       setSession({ user });
//       return user;
//     },
//     onSuccess: (user) => {
//       navigate(location.state?.from?.pathname || dashboardPath(user.role), { replace: true });
//     }
//   });

//   return (
//     <AuthShell title="Welcome back" subtitle="Sign in to continue to your healthcare workspace.">
//       <form className="space-y-4" onSubmit={handleSubmit((values) => mutation.mutate(values))}>
//         {mutation.error && <Notice tone="rose">{apiErrorMessage(mutation.error)}</Notice>}
//         <Field error={formState.errors.username?.message} label="Username">
//           <Input {...register("username", { required: "Username is required" })} autoComplete="username" error={formState.errors.username} />
//         </Field>
//         <Field error={formState.errors.password?.message} label="Password">
//           <Input
//             {...register("password", { required: "Password is required" })}
//             autoComplete="current-password"
//             error={formState.errors.password}
//             type="password"
//           />
//         </Field>
//         <Button className="w-full" loading={mutation.isPending} type="submit">
//           Sign in
//         </Button>
//       </form>
//       <p className="mt-5 text-center text-sm text-slate-500">
//         New patient?{" "}
//         <Link className="font-semibold text-clinic-700 hover:text-clinic-900" to="/register">
//           Create an account
//         </Link>
//       </p>
//     </AuthShell>
//   );
// }
import { useMutation } from "@tanstack/react-query";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import { HeartPulse, ShieldCheck, Lock, Stethoscope } from "lucide-react";

import { getMe, login } from "../../api/auth";
import { useAuthStore } from "../../store/authStore";
import { apiErrorMessage } from "../../utils/api";
import { dashboardPath } from "../../utils/roles";

/* ─── tiny local primitives (no AuthShell needed) ─── */

function FieldError({ message }) {
  if (!message) return null;
  return (
    <p className="mt-1 text-xs text-red-500">{message}</p>
  );
}

function Notice({ children }) {
  return (
    <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      {children}
    </div>
  );
}

/* ─── main page ─── */

export default function Login() {
  const navigate   = useNavigate();
  const location   = useLocation();
  const setSession = useAuthStore((state) => state.setSession);

  const { register, handleSubmit, formState } = useForm({
    defaultValues: { username: "", password: "" },
  });

  const mutation = useMutation({
    mutationFn: async (values) => {
      const tokens = await login(values);
      setSession({ access: tokens.access, refresh: tokens.refresh });
      const user = await getMe();
      setSession({ user });
      return user;
    },
    onSuccess: (user) => {
      navigate(
        location.state?.from?.pathname || dashboardPath(user.role),
        { replace: true }
      );
    },
  });

  return (
    <main
      className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10"
      style={{ fontFamily: "'Sora', sans-serif" }}
    >
      {/* Google font – inject once */}
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700&display=swap');`}</style>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="w-full max-w-md"
      >
        <div className="rounded-2xl border border-slate-200 bg-white px-8 py-9 shadow-sm">

          {/* ── Logo ── */}
          <div className="mb-8 flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-clinic-700 text-white">
              <HeartPulse className="h-5 w-5" />
            </div>
            <div>
              <p className="text-base font-bold leading-none text-slate-900">Osra Clinic</p>
            </div>
          </div>

          {/* ── Heading ── */}
          <h1 className="text-2xl font-bold text-slate-900">Welcome back</h1>

          {/* ── Form ── */}
          <form onSubmit={handleSubmit((values) => mutation.mutate(values))} noValidate>
            {mutation.error && <Notice>{apiErrorMessage(mutation.error)}</Notice>}

            {/* Username */}
            <div className="mb-4">
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Username
              </label>
              <input
                {...register("username", { required: "Username is required" })}
                autoComplete="username"
                placeholder="Enter your username"
                className={`w-full rounded-lg border bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-clinic-700 focus:ring-2 focus:ring-clinic-100 ${
                  formState.errors.username ? "border-red-400" : "border-slate-200"
                }`}
              />
              <FieldError message={formState.errors.username?.message} />
            </div>

            {/* Password */}
            <div className="mb-6">
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Password
              </label>
              <input
                {...register("password", { required: "Password is required" })}
                autoComplete="current-password"
                type="password"
                placeholder="••••••••"
                className={`w-full rounded-lg border bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-clinic-700 focus:ring-2 focus:ring-clinic-100 ${
                  formState.errors.password ? "border-red-400" : "border-slate-200"
                }`}
              />
              <FieldError message={formState.errors.password?.message} />
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={mutation.isPending}
              className="w-full rounded-lg bg-clinic-700 py-2.5 text-sm font-semibold text-white transition hover:bg-clinic-900 active:scale-[0.98] disabled:opacity-60"
            >
              {mutation.isPending ? "Signing in…" : "Sign in"}
            </button>
          </form>

          {/* ── Divider ── */}
          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-100" />
            <span className="text-xs text-slate-400">Osra Clinic</span>
            <div className="h-px flex-1 bg-slate-100" />
          </div>

          

          {/* ── Register link ── */}
          <p className="text-center text-sm text-slate-500">
            New patient?{" "}
            <Link
              to="/register"
              className="font-semibold text-clinic-700 hover:text-clinic-900"
            >
              Create an account
            </Link>
          </p>

        </div>
      </motion.div>
    </main>
  );
}