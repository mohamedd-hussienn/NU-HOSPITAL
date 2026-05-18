// import { CalendarDays, CreditCard, FileText, HeartPulse, Pill, ScanLine } from "lucide-react";

// import ClinicalTrendChart from "../../components/dashboard/ClinicalTrendChart";
// import MetricCard from "../../components/dashboard/MetricCard";
// import StatusTable from "../../components/dashboard/StatusTable";
// import { Card, CardBody, CardHeader } from "../../components/ui/Card";
// import PageHeader from "../../components/layout/PageHeader";
// import {
//   useAppointments,
//   useEmrs,
//   useInvoices,
//   useLabRequests,
//   usePrescriptions,
//   useTreatments
// } from "../../hooks/useAppData";
// import { formatDateTime, formatMoney } from "../../utils/format";

// export default function PatientDashboard() {
//   const appointments = useAppointments();
//   const emrs = useEmrs();
//   const treatments = useTreatments();
//   const prescriptions = usePrescriptions();
//   const labs = useLabRequests();
//   const invoices = useInvoices();
//   const pendingInvoices = (invoices.data || []).filter((item) => item.status === "pending");

//   return (
//     <>
//       <PageHeader
//         title="Your health dashboard"
//         description="Appointments, clinical history, prescriptions, diagnostics, and payments are synchronized with the care network."
//       />
//       <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
//         <MetricCard detail="Booked visits" icon={CalendarDays} title="Appointments" value={appointments.data?.length || 0} />
//         <MetricCard accent="bg-emerald-50 text-emerald-700" detail="Visit records" icon={FileText} title="Treatments" value={treatments.data?.length || 0} />
//         <MetricCard accent="bg-amber-50 text-amber-700" detail="Medication plans" icon={Pill} title="Prescriptions" value={prescriptions.data?.length || 0} />
//         <MetricCard
//           accent="bg-rose-50 text-rose-700"
//           detail="Outstanding balance"
//           icon={CreditCard}
//           title="Pending invoices"
//           value={formatMoney(pendingInvoices.reduce((sum, item) => sum + Number(item.amount || 0), 0))}
//         />
//       </div>
//       <div className="mt-6 grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
//         <Card>
//           <CardHeader description="Live counts from your clinical records." title="Care activity" />
//           <CardBody>
//             <ClinicalTrendChart appointments={appointments.data} labRequests={labs.data} prescriptions={prescriptions.data} />
//           </CardBody>
//         </Card>
//         <Card>
//           <CardHeader description="High-level medical profile." title="EMR summary" />
//           <CardBody>
//             {emrs.data?.[0] ? (
//               <div className="space-y-4">
//                 <div className="flex items-center gap-3">
//                   <div className="rounded-lg bg-clinic-50 p-3 text-clinic-700">
//                     <HeartPulse className="h-5 w-5" />
//                   </div>
//                   <div>
//                     <p className="font-semibold text-slate-950">{emrs.data[0].patient_name}</p>
//                     <p className="text-sm text-slate-500">MRN {emrs.data[0].patient_mrn}</p>
//                   </div>
//                 </div>
//                 <div>
//                   <p className="text-sm font-semibold text-slate-700">Allergies</p>
//                   <p className="mt-1 text-sm text-slate-500">{emrs.data[0].allergies?.join(", ") || "None recorded"}</p>
//                 </div>
//                 <div>
//                   <p className="text-sm font-semibold text-slate-700">Ongoing conditions</p>
//                   <p className="mt-1 text-sm text-slate-500">{emrs.data[0].ongoing_conditions?.join(", ") || "None recorded"}</p>
//                 </div>
//               </div>
//             ) : (
//               <p className="text-sm text-slate-500">Your EMR will appear after registration completes.</p>
//             )}
//           </CardBody>
//         </Card>
//       </div>
//       <div className="mt-6 grid gap-6 xl:grid-cols-2">
//         <Card>
//           <CardHeader title="Upcoming appointments" />
//           <CardBody className="p-0">
//             <StatusTable
//               columns={[
//                 { key: "doctor_name", label: "Doctor" },
//                 { key: "reason", label: "Reason" },
//                 { key: "scheduled_start", label: "When", render: (row) => formatDateTime(row.scheduled_start) },
//                 { key: "status", label: "Status", status: true }
//               ]}
//               emptyTitle="No appointments booked"
//               rows={appointments.data || []}
//             />
//           </CardBody>
//         </Card>
//         <Card>
//           <CardHeader title="Diagnostic requests" />
//           <CardBody className="p-0">
//             <StatusTable
//               columns={[
//                 { key: "requested_by_name", label: "Requested by" },
//                 { key: "priority", label: "Priority" },
//                 { key: "requested_at", label: "Requested", render: (row) => formatDateTime(row.requested_at) },
//                 { key: "status", label: "Status", status: true }
//               ]}
//               emptyTitle="No diagnostic requests"
//               rows={labs.data || []}
//             />
//           </CardBody>
//         </Card>
//       </div>
//     </>
//   );
// }
import { Link } from "react-router-dom";
import {
  CalendarDays,
  CreditCard,
  FileText,
  HeartPulse,
  Pill
} from "lucide-react";

import ClinicalTrendChart from "../../components/dashboard/ClinicalTrendChart";
import MetricCard from "../../components/dashboard/MetricCard";
import StatusTable from "../../components/dashboard/StatusTable";
import { Card, CardBody, CardHeader } from "../../components/ui/Card";
import PageHeader from "../../components/layout/PageHeader";

import {
  useAppointments,
  useEmrs,
  useInvoices,
  useLabRequests,
  usePrescriptions,
  useTreatments
} from "../../hooks/useAppData";

import {
  formatDateTime,
  formatMoney
} from "../../utils/format";

export default function PatientDashboard() {
  const appointments = useAppointments();
  const emrs = useEmrs();
  const treatments = useTreatments();
  const prescriptions = usePrescriptions();
  const labs = useLabRequests();
  const invoices = useInvoices();

  const pendingInvoices = (invoices.data || []).filter(
    (item) => item.status === "pending"
  );

  return (
    <>
      <PageHeader
        title="Your health dashboard"
        description="Appointments, treatments, prescriptions, diagnostics, and payments synchronized in one place."
      />

      {/* METRIC CARDS */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">

        <Link to="/patient/appointments">
          <MetricCard
            detail="Booked visits"
            icon={CalendarDays}
            title="Appointments"
            value={appointments.data?.length || 0}
          />
        </Link>

        <Link to="/patient/treatments">
          <MetricCard
            accent="bg-emerald-50 text-emerald-700"
            detail="Visit records"
            icon={FileText}
            title="Treatments"
            value={treatments.data?.length || 0}
          />
        </Link>

        <Link to="/patient/prescriptions">
          <MetricCard
            accent="bg-amber-50 text-amber-700"
            detail="Medication plans"
            icon={Pill}
            title="Prescriptions"
            value={prescriptions.data?.length || 0}
          />
        </Link>

        <Link to="/patient/payments">
          <MetricCard
            accent="bg-rose-50 text-rose-700"
            detail="Outstanding balance"
            icon={CreditCard}
            title="Pending invoices"
            value={formatMoney(
              pendingInvoices.reduce(
                (sum, item) => sum + Number(item.amount || 0),
                0
              )
            )}
          />
        </Link>

      </div>

      {/* CHART + EMR */}
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">

        <Card>
          <CardHeader
            description="Live counts from your clinical records."
            title="Care activity"
          />

          <CardBody>
            <ClinicalTrendChart
              appointments={appointments.data}
              labRequests={labs.data}
              prescriptions={prescriptions.data}
            />
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            description="High-level medical profile."
            title="EHR summary"
          />

          <CardBody>
            {emrs.data?.[0] ? (
              <div className="space-y-4">

                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-clinic-50 p-3 text-clinic-700">
                    <HeartPulse className="h-5 w-5" />
                  </div>

                  <div>
                    <p className="font-semibold text-slate-950">
                      {emrs.data[0].patient_name}
                    </p>

                    <p className="text-sm text-slate-500">
                      MRN {emrs.data[0].patient_mrn}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-sm font-semibold text-slate-700">
                    Allergies
                  </p>

                  <p className="mt-1 text-sm text-slate-500">
                    {emrs.data[0].allergies?.join(", ") ||
                      "None recorded"}
                  </p>
                </div>

                <div>
                  <p className="text-sm font-semibold text-slate-700">
                    Ongoing conditions
                  </p>

                  <p className="mt-1 text-sm text-slate-500">
                    {emrs.data[0].ongoing_conditions?.join(", ") ||
                      "None recorded"}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                Your EHR will appear after registration completes.
              </p>
            )}
          </CardBody>
        </Card>

      </div>

      {/* TABLES */}
      <div className="mt-6 grid gap-6 xl:grid-cols-2">

        <Card>
          <CardHeader title="Upcoming appointments" />

          <CardBody className="p-0">
            <StatusTable
              columns={[
                {
                  key: "doctor_name",
                  label: "Doctor"
                },
                {
                  key: "reason",
                  label: "Reason"
                },
                {
                  key: "scheduled_start",
                  label: "When",
                  render: (row) =>
                    formatDateTime(row.scheduled_start)
                },
                {
                  key: "status",
                  label: "Status",
                  status: true
                }
              ]}
              emptyTitle="No appointments booked"
              rows={appointments.data || []}
            />
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Diagnostic requests" />

          <CardBody className="p-0">
            <StatusTable
              columns={[
                {
                  key: "requested_by_name",
                  label: "Requested by"
                },
                {
                  key: "priority",
                  label: "Priority"
                },
                {
                  key: "requested_at",
                  label: "Requested",
                  render: (row) =>
                    formatDateTime(row.requested_at)
                },
                {
                  key: "status",
                  label: "Status",
                  status: true
                }
              ]}
              emptyTitle="No diagnostic requests"
              rows={labs.data || []}
            />
          </CardBody>
        </Card>

      </div>
    </>
  );
}