// import { HeartPulse } from "lucide-react";
// import { motion } from "framer-motion";

// export default function AuthShell({ title, subtitle, children }) {
//   return (
//     <main className="grid min-h-screen lg:grid-cols-[0.95fr_1.05fr]">
//       <section className="hidden bg-clinic-900 text-white lg:block">
//         <div className="flex h-full flex-col justify-between p-10">
//           <div className="flex items-center gap-3">
//             <div className="grid h-11 w-11 place-items-center rounded-lg bg-white text-clinic-700">
//               <HeartPulse className="h-6 w-6" />
//             </div>
//             <div>
//               <p className="font-bold">CareBridge</p>
//               <p className="text-sm text-clinic-100">Integrated Healthcare Network</p>
//             </div>
//           </div>
//           <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="max-w-xl">
//             <p className="text-sm font-semibold uppercase tracking-[0.18em] text-clinic-100">Clinic + Lab</p>
//             <h1 className="mt-5 text-5xl font-bold leading-tight">One clinical workspace for connected care.</h1>
//             <p className="mt-5 text-lg leading-8 text-clinic-100">
//               Patients, doctors, pharmacists, diagnostic teams, and administrators share one secure operating layer.
//             </p>
//           </motion.div>
//           <div className="grid grid-cols-3 gap-3 text-sm text-clinic-100">
//             <div className="rounded-lg border border-white/15 p-4">EMR</div>
//             <div className="rounded-lg border border-white/15 p-4">Prescriptions</div>
//             <div className="rounded-lg border border-white/15 p-4">Diagnostics</div>
//           </div>
//         </div>
//       </section>
//       <section className="flex items-center justify-center px-4 py-10">
//         <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-xl">
//           <div className="mb-8 flex items-center gap-3 lg:hidden">
//             <div className="grid h-11 w-11 place-items-center rounded-lg bg-clinic-600 text-white">
//               <HeartPulse className="h-6 w-6" />
//             </div>
//             <div>
//               <p className="font-bold text-slate-950">CareBridge</p>
//               <p className="text-sm text-slate-500">Healthcare Network</p>
//             </div>
//           </div>
//           <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-soft sm:p-8">
//             <h1 className="text-2xl font-bold text-slate-950">{title}</h1>
//             <p className="mt-2 text-sm text-slate-500">{subtitle}</p>
//             <div className="mt-6">{children}</div>
//           </div>
//         </motion.div>
//       </section>
//     </main>
//   );
// }
import { HeartPulse } from "lucide-react";
import { motion } from "framer-motion";

export default function AuthShell({ title, children }) {
  return (
    <main className="grid min-h-screen lg:grid-cols-[0.95fr_1.05fr]">

      {/* ── Left panel ── */}
      <section className="hidden bg-clinic-900 text-white lg:block">
        <div className="flex h-full flex-col justify-between p-10">

          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-lg bg-white text-clinic-700">
              <HeartPulse className="h-6 w-6" />
            </div>
            <div>
              <p className="font-bold">Osra Clinic</p>
              <p className="text-sm text-clinic-100">Integrated Healthcare Network</p>
            </div>
          </div>

          {/* Welcome message */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="max-w-xl">
            <h1 className="mt-5 text-5xl font-bold leading-tight">Welcome to Osra Clinic</h1>
            <p className="mt-5 text-lg leading-8 text-clinic-100">
              Your trusted healthcare destination — sign in to access your workspace.
            </p>
          </motion.div>

          {/* Footer badges */}
          <div className="grid grid-cols-3 gap-3 text-sm text-clinic-100">
            
          </div>

        </div>
      </section>

      {/* ── Right panel (form) ── */}
      <section className="flex items-center justify-center px-4 py-10">
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-xl">

          {/* Mobile logo */}
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="grid h-11 w-11 place-items-center rounded-lg bg-clinic-600 text-white">
              <HeartPulse className="h-6 w-6" />
            </div>
            <div>
              <p className="font-bold text-slate-950">Osra Clinic</p>
              
            </div>
          </div>

          {/* Form card */}
          <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-soft sm:p-8">
            <h1 className="text-2xl font-bold text-slate-950">{title}</h1>
            <div className="mt-6">{children}</div>
          </div>

        </motion.div>
      </section>

    </main>
  );
}