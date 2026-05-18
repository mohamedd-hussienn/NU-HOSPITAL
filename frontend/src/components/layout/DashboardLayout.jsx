// import { Outlet, useLocation } from "react-router-dom";

// import { useAppointments, useInvoices, useLabRequests, usePrescriptions } from "../../hooks/useAppData";
// import { useAuthStore } from "../../store/authStore";
// import { formatDateTime } from "../../utils/format";
// import Sidebar from "./Sidebar";
// import Topbar from "./Topbar";

// const titles = {
//   "/patient": "Patient Dashboard",
//   "/patient/appointments": "Appointments",
//   "/patient/emr": "Electronic Medical Record",
//   "/patient/prescriptions": "Prescriptions",
//   "/patient/lab-results": "Lab & X-Ray Results",
//   "/patient/payments": "Payments",
//   "/doctor": "Doctor Dashboard",
//   "/doctor/schedule": "Schedule",
//   "/doctor/treatments": "Treatment Records",
//   "/doctor/prescriptions": "Prescriptions",
//   "/doctor/lab-requests": "Diagnostic Requests",
//   "/doctor/patients": "Patient History",
//   "/pharmacy": "Pharmacy Integration",
//   "/lab": "Lab Dashboard",
//   "/lab/requests": "Diagnostic Requests",
//   "/lab/results": "Results",
//   "/admin": "Admin Dashboard",
//   "/admin/users": "Users",
//   "/admin/system": "System Overview"
// };

// export default function DashboardLayout() {
//   const user = useAuthStore((state) => state.user);
//   const location = useLocation();
//   const appointments = useAppointments();
//   const prescriptions = usePrescriptions();
//   const labs = useLabRequests();
//   const invoices = useInvoices();

//   const notifications = [
//     ...(appointments.data || []).slice(0, 2).map((item) => ({
//       id: `appointment-${item.id}`,
//       title: "Appointment update",
//       detail: `${item.reason} at ${formatDateTime(item.scheduled_start)}`
//     })),
//     ...(prescriptions.data || []).slice(0, 2).map((item) => ({
//       id: `prescription-${item.id}`,
//       title: "Prescription status",
//       detail: item.status
//     })),
//     ...(labs.data || []).slice(0, 2).map((item) => ({
//       id: `lab-${item.id}`,
//       title: "Diagnostic request",
//       detail: item.status
//     })),
//     ...(invoices.data || [])
//       .filter((item) => item.status === "pending")
//       .slice(0, 2)
//       .map((item) => ({
//         id: `invoice-${item.id}`,
//         title: "Invoice pending",
//         detail: item.invoice_number
//       }))
//   ];

//   return (
//     <div className="min-h-screen lg:flex">
//       <Sidebar role={user?.role} />
//       <div className="min-w-0 flex-1">
//         <Topbar notifications={notifications} title={titles[location.pathname] || "CareBridge"} />
//         <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
//           <Outlet />
//         </main>
//       </div>
//     </div>
//   );
// }
import { Outlet, useLocation } from "react-router-dom";

import { useAppointments, useInvoices, useLabRequests, usePrescriptions } from "../../hooks/useAppData";
import { useAuthStore } from "../../store/authStore";
import { formatDateTime } from "../../utils/format";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

const titles = {
  "/patient":               "Patient Dashboard",
  "/patient/appointments":  "Appointments",
  "/patient/emr":           "Electronic Health Record",
  "/patient/prescriptions": "Prescriptions",
  "/patient/lab-results":   "Lab & X-Ray Results",
  "/patient/payments":      "Payments",
  "/doctor":                "Doctor Dashboard",
  "/doctor/schedule":       "Schedule",
  "/doctor/treatments":     "Treatment Records",
  "/doctor/prescriptions":  "Prescriptions",
  "/doctor/lab-requests":   "Lab Orders",
  "/doctor/patients":       "Patient History",
  "/pharmacy":              "Pharmacy Integration",
  "/lab":                   "Lab Dashboard",
  "/lab/requests":          "Lab Requests",
  "/lab/results":           "Results",
  "/admin":                 "Admin Dashboard",
  "/admin/users":           "Users",
  "/admin/system":          "System Overview",
};

export default function DashboardLayout() {
  const user         = useAuthStore((state) => state.user);
  const location     = useLocation();
  const appointments  = useAppointments();
  const prescriptions = usePrescriptions();
  const labs          = useLabRequests();
  const invoices      = useInvoices();

  // Guard: session not yet resolved
  if (!user) return null;

  const notifications = [
    ...(appointments.data || []).slice(0, 2).map((item) => ({
      id:     `appointment-${item.id}`,
      title:  "Appointment update",
      detail: `${item.reason} at ${formatDateTime(item.scheduled_start)}`,
    })),
    ...(prescriptions.data || []).slice(0, 2).map((item) => ({
      id:     `prescription-${item.id}`,
      title:  "Prescription status",
      detail: item.status,
    })),
    ...(labs.data || []).slice(0, 2).map((item) => ({
      id:     `lab-${item.id}`,
      title:  "Diagnostic request",
      detail: item.status,
    })),
    ...(invoices.data || [])
      .filter((item) => item.status === "pending")
      .slice(0, 2)
      .map((item) => ({
        id:     `invoice-${item.id}`,
        title:  "Invoice pending",
        detail: item.invoice_number,
      })),
  ];

  return (
    <div className="min-h-screen lg:flex">
      <Sidebar role={user.role} />
      <div className="min-w-0 flex-1">
        <Topbar
          notifications={notifications}
          title={titles[location.pathname] || "Osra Clinic"} 
        />
        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}