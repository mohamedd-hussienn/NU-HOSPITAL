import { Navigate, Route, Routes } from "react-router-dom";

import ProtectedRoute from "../components/auth/ProtectedRoute";
import RoleRedirect from "../components/auth/RoleRedirect";
import DashboardLayout from "../components/layout/DashboardLayout";
import AdminDashboard from "../pages/admin/Dashboard";
import AdminSystem from "../pages/admin/System";
import AdminUsers from "../pages/admin/Users";
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import DoctorDashboard from "../pages/doctor/Dashboard";
import DoctorLabRequests from "../pages/doctor/LabRequests";
import DoctorPatientHistory from "../pages/doctor/PatientHistory";
import DoctorPrescriptions from "../pages/doctor/Prescriptions";
import DoctorSchedule from "../pages/doctor/Schedule";
import DoctorTreatmentRecords from "../pages/doctor/TreatmentRecords";
import LabDashboard from "../pages/lab/Dashboard";
import LabRequests from "../pages/lab/Requests";
import LabResults from "../pages/lab/Results";
import PatientAppointments from "../pages/patient/Appointments";
import PatientDashboard from "../pages/patient/Dashboard";
import PatientEMR from "../pages/patient/EMR";
import PatientLabResults from "../pages/patient/LabResults";
import PatientPayments from "../pages/patient/Payments";
import PatientPrescriptions from "../pages/patient/Prescriptions";
import PharmacyDisabled from "../pages/pharmacy/Disabled";

export default function AppRouter() {
  return (
    <Routes>
      <Route element={<RoleRedirect />} path="/" />
      <Route element={<Login />} path="/login" />
      <Route element={<Register />} path="/register" />

      <Route element={<ProtectedRoute roles={["patient"]} />}>
        <Route element={<DashboardLayout />}>
          <Route element={<PatientDashboard />} path="/patient" />
          <Route element={<PatientAppointments />} path="/patient/appointments" />
          <Route element={<PatientEMR />} path="/patient/emr" />
          <Route element={<PatientPrescriptions />} path="/patient/prescriptions" />
          <Route element={<PatientLabResults />} path="/patient/lab-results" />
          <Route element={<PatientPayments />} path="/patient/payments" />
        </Route>
      </Route>

      <Route element={<ProtectedRoute roles={["doctor"]} />}>
        <Route element={<DashboardLayout />}>
          <Route element={<DoctorDashboard />} path="/doctor" />
          <Route element={<DoctorSchedule />} path="/doctor/schedule" />
          <Route element={<DoctorTreatmentRecords />} path="/doctor/treatments" />
          <Route element={<DoctorPrescriptions />} path="/doctor/prescriptions" />
          <Route element={<DoctorLabRequests />} path="/doctor/lab-requests" />
          <Route element={<DoctorPatientHistory />} path="/doctor/patients" />
        </Route>
      </Route>

      <Route element={<ProtectedRoute roles={["pharmacist"]} />}>
        <Route element={<DashboardLayout />}>
          <Route element={<PharmacyDisabled />} path="/pharmacy" />
        </Route>
      </Route>

      <Route element={<ProtectedRoute roles={["lab_technician"]} />}>
        <Route element={<DashboardLayout />}>
          <Route element={<LabDashboard />} path="/lab" />
          <Route element={<LabRequests />} path="/lab/requests" />
          <Route element={<LabResults />} path="/lab/results" />
        </Route>
      </Route>

      <Route element={<ProtectedRoute roles={["admin"]} />}>
        <Route element={<DashboardLayout />}>
          <Route element={<AdminDashboard />} path="/admin" />
          <Route element={<AdminUsers />} path="/admin/users" />
          <Route element={<AdminSystem />} path="/admin/system" />
        </Route>
      </Route>

      <Route element={<Navigate replace to="/" />} path="*" />
    </Routes>
  );
}
