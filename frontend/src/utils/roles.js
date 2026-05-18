export const roles = {
  patient: "patient",
  doctor: "doctor",
  pharmacist: "pharmacist",
  labTechnician: "lab_technician",
  admin: "admin"
};

export function dashboardPath(role) {
  const paths = {
    patient: "/patient",
    doctor: "/doctor",
    pharmacist: "/pharmacy",
    lab_technician: "/lab",
    admin: "/admin"
  };
  return paths[role] || "/login";
}

export function roleLabel(role) {
  const labels = {
    patient: "Patient",
    doctor: "Doctor",
    pharmacist: "Pharmacist",
    lab_technician: "Diagnostic Lab",
    admin: "Admin"
  };
  return labels[role] || "Care Team";
}
