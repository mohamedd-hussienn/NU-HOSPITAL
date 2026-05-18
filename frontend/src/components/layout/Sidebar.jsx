// import { NavLink } from "react-router-dom";
// import { HeartPulse, X } from "lucide-react";
// import clsx from "clsx";

// import { useUserStore } from "../../store/userStore";
// import { navByRole } from "./navConfig";

// export default function Sidebar({ role }) {
//   const sidebarOpen = useUserStore((state) => state.sidebarOpen);
//   const setSidebarOpen = useUserStore((state) => state.setSidebarOpen);
//   const nav = navByRole[role] || [];

//   return (
//     <>
//       <div
//         className={clsx(
//           "fixed inset-0 z-30 bg-slate-950/40 transition lg:hidden",
//           sidebarOpen ? "opacity-100" : "pointer-events-none opacity-0"
//         )}
//         onClick={() => setSidebarOpen(false)}
//       />
//       <aside
//         className={clsx(
//           "fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-slate-200 bg-white transition-transform lg:static lg:translate-x-0",
//           sidebarOpen ? "translate-x-0" : "-translate-x-full"
//         )}
//       >
//         <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5">
//           <div className="flex items-center gap-3">
//             <div className="grid h-10 w-10 place-items-center rounded-lg bg-clinic-600 text-white shadow-soft">
//               <HeartPulse className="h-5 w-5" />
//             </div>
//             <div>
//               <p className="text-sm font-bold text-slate-950">Osra Clinic</p>
//               <p className="text-xs text-slate-500">Clinical dashboard</p>
//             </div>
//           </div>
//           <button className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden" onClick={() => setSidebarOpen(false)}>
//             <X className="h-5 w-5" />
//           </button>
//         </div>
//         <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
//           {nav.map((item) => (
//             <NavLink
//               className={({ isActive }) =>
//                 clsx(
//                   "flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-semibold transition",
//                   isActive ? "bg-clinic-50 text-clinic-700" : "text-slate-600 hover:bg-slate-50 hover:text-slate-950"
//                 )
//               }
//               end={item.to.split("/").length <= 2}
//               key={item.to}
//               onClick={() => setSidebarOpen(false)}
//               to={item.to}
//             >
//               <item.icon className="h-5 w-5" />
//               {item.label}
//             </NavLink>
//           ))}
//         </nav>
//         <div className="border-t border-slate-100 p-4">
//           <div className="rounded-lg bg-slate-50 p-4">
//             <p className="text-sm font-semibold text-slate-800">Secure clinical workspace</p>
//             <p className="mt-1 text-xs leading-5 text-slate-500">Role-scoped access is enforced by the API.</p>
//           </div>
//         </div>
//       </aside>
//     </>
//   );
// }
import { NavLink } from "react-router-dom";
import { X } from "lucide-react";
import clsx from "clsx";

import { useUserStore } from "../../store/userStore";
import { navByRole } from "./navConfig";

/* ── Modern tech dental smile logo ── */
function DentalLogo() {
  return (
    <svg
      width="64"
      height="64"
      viewBox="2 5 96 88"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Osra Clinic dental logo"
    >
      <defs>
       
        <linearGradient id="toothGradient" x1="24" y1="18" x2="40" y2="48">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#DCEBFF" />
        </linearGradient>
      </defs>

      {/* O Shape */}
      <ellipse
        cx="12"
        cy="32"
        rx="22"
        ry="22"
        stroke="url(#oGradient)"
        strokeWidth="78"
      />

      {/* Shine */}
      <path
        d="M23 14C19 18 17 24 17 30"
        stroke="#FFFFFF"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.9"
      />

      {/* Tooth */}
      <path
        d="
          M25 22
          C22 22 20 25 20 30
          C20 35 23 40 25 46
          C26 49 29 50 31 46
          C32 44 32 41 32 39
          C32 41 32 44 33 46
          C35 50 38 49 39 46
          C41 40 44 35 44 30
          C44 25 42 22 39 22
          C36 22 35 24 32 24
          C29 24 28 22 25 22
        "
        fill="url(#toothGradient)"
      />
    </svg>
  );
}

export default function Sidebar({ role }) {
  const sidebarOpen    = useUserStore((state) => state.sidebarOpen);
  const setSidebarOpen = useUserStore((state) => state.setSidebarOpen);
  const nav            = navByRole[role] || [];

  return (
    <>
      <div
        className={clsx(
          "fixed inset-0 z-30 bg-slate-950/40 transition lg:hidden",
          sidebarOpen ? "opacity-100" : "pointer-events-none opacity-0"
        )}
        onClick={() => setSidebarOpen(false)}
      />
      <aside
        className={clsx(
          "fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-slate-200 bg-white transition-transform lg:static lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* ── Brand header ── */}
        <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-clinic-600 shadow-soft">
              <DentalLogo />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-950">Osra Clinic</p>
              <p className="text-xs text-slate-500">Clinical dashboard</p>
            </div>
          </div>
          <button
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* ── Nav links ── */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {nav.map((item) => (
            <NavLink
              className={({ isActive }) =>
                clsx(
                  "flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-semibold transition",
                  isActive
                    ? "bg-clinic-50 text-clinic-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-950"
                )
              }
              end={item.to.split("/").length <= 2}
              key={item.to}
              onClick={() => setSidebarOpen(false)}
              to={item.to}
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        
      </aside>
    </>
  );
}