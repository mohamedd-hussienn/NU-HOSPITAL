import {
  Activity,
  CalendarDays,
  ClipboardPlus,
  CreditCard,
  FileText,
  HeartPulse,
  LayoutDashboard,
  PackageCheck,
  Pill,
  ScanLine,
  ShieldCheck,
  Stethoscope,
  Users
} from "lucide-react";

export const navByRole = {
  patient: [
    { label: "Dashboard", to: "/patient", icon: LayoutDashboard },
    { label: "Appointments", to: "/patient/appointments", icon: CalendarDays },
    { label: "EHR", to: "/patient/emr", icon: HeartPulse },
    { label: "Prescriptions", to: "/patient/prescriptions", icon: Pill },
    { label: "Lab Results", to: "/patient/lab-results", icon: ScanLine },
    { label: "Payments", to: "/patient/payments", icon: CreditCard }
  ],
  doctor: [
    { label: "Dashboard", to: "/doctor", icon: LayoutDashboard },
    { label: "Schedule", to: "/doctor/schedule", icon: CalendarDays },
    { label: "Treatments", to: "/doctor/treatments", icon: ClipboardPlus },
    { label: "Prescriptions", to: "/doctor/prescriptions", icon: Pill },
    { label: "Lab", to: "/doctor/lab-requests", icon: ScanLine },
    { label: "Patient History", to: "/doctor/patients", icon: FileText }
  ],
  pharmacist: [
    { label: "Dashboard", to: "/pharmacy", icon: LayoutDashboard }
  ],
  lab_technician: [
    { label: "Dashboard", to: "/lab", icon: LayoutDashboard },
    { label: "Requests", to: "/lab/requests", icon: ScanLine },
    { label: "Results", to: "/lab/results", icon: FileText }
  ],
  admin: [
    { label: "Dashboard", to: "/admin", icon: LayoutDashboard },
    { label: "Users", to: "/admin/users", icon: Users },
    { label: "System", to: "/admin/system", icon: ShieldCheck },
    { label: "Clinic", to: "/doctor/schedule", icon: Stethoscope }
  ]
};
