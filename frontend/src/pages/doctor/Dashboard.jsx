// import { CalendarClock, ClipboardPlus, Pill, ScanLine } from "lucide-react";

// import ClinicalTrendChart from "../../components/dashboard/ClinicalTrendChart";
// import MetricCard from "../../components/dashboard/MetricCard";
// import StatusTable from "../../components/dashboard/StatusTable";
// import { Card, CardBody, CardHeader } from "../../components/ui/Card";
// import PageHeader from "../../components/layout/PageHeader";
// import { useAppointments, useLabRequests, usePrescriptions, useTreatments } from "../../hooks/useAppData";
// import { formatDateTime } from "../../utils/format";

// export default function DoctorDashboard() {
//   const appointments = useAppointments();
//   const treatments = useTreatments();
//   const prescriptions = usePrescriptions();
//   const labs = useLabRequests();

//   return (
//     <>
//       <PageHeader title="Doctor workspace" description="Clinical schedule, treatment records, medication plans, and diagnostics." />
//       <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
//         <MetricCard icon={CalendarClock} title="Schedule" value={appointments.data?.length || 0} />
//         <MetricCard accent="bg-emerald-50 text-emerald-700" icon={ClipboardPlus} title="Treatment records" value={treatments.data?.length || 0} />
//         <MetricCard accent="bg-amber-50 text-amber-700" icon={Pill} title="Prescriptions" value={prescriptions.data?.length || 0} />
//         <MetricCard accent="bg-sky-50 text-sky-700" icon={ScanLine} title="Diagnostic requests" value={labs.data?.length || 0} />
//       </div>
//       <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_1fr]">
//         <Card>
//           <CardHeader title="Clinical activity" />
//           <CardBody>
//             <ClinicalTrendChart appointments={appointments.data} labRequests={labs.data} prescriptions={prescriptions.data} />
//           </CardBody>
//         </Card>
//         <Card>
//           <CardHeader title="Today's queue" />
//           <CardBody className="p-0">
//             <StatusTable
//               columns={[
//                 { key: "patient_name", label: "Patient" },
//                 { key: "reason", label: "Reason" },
//                 { key: "scheduled_start", label: "Time", render: (row) => formatDateTime(row.scheduled_start) },
//                 { key: "status", label: "Status", status: true }
//               ]}
//               emptyTitle="No appointments in queue"
//               rows={appointments.data || []}
//             />
//           </CardBody>
//         </Card>
//       </div>
//     </>
//   );
// }
import { CalendarClock, ClipboardPlus, Pill, ScanLine } from "lucide-react";

import ClinicalTrendChart from "../../components/dashboard/ClinicalTrendChart";
import MetricCard from "../../components/dashboard/MetricCard";
import StatusTable from "../../components/dashboard/StatusTable";
import { Card, CardBody, CardHeader } from "../../components/ui/Card";
import PageHeader from "../../components/layout/PageHeader";
import { useAppointments, useLabRequests, usePrescriptions, useTreatments } from "../../hooks/useAppData";
import { formatDateTime } from "../../utils/format";

export default function DoctorDashboard() {
  const appointments  = useAppointments();
  const treatments    = useTreatments();
  const prescriptions = usePrescriptions();
  const labs          = useLabRequests();

  const count = (query) => {
    if (query.isLoading) return "…";
    if (query.isError)   return "—";
    return query.data?.length ?? 0;
  };

  return (
    <>
      {/* title only — description removed */}
      <PageHeader title="Doctor workspace" />

      {/* ── Metric cards — clinic-* tokens instead of hardcoded colours ── */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          icon={CalendarClock}
          title="Schedule"
          value={count(appointments)}
        />
        <MetricCard
          accent="bg-clinic-50 text-clinic-700"
          icon={ClipboardPlus}
          title="Treatment records"
          value={count(treatments)}
        />
        <MetricCard
          accent="bg-amber-50 text-amber-700"
          icon={Pill}
          title="Prescriptions"
          value={count(prescriptions)}
        />
        <MetricCard
          accent="bg-sky-50 text-sky-700"
          icon={ScanLine}
          title="Diagnostic requests"
          value={count(labs)}
        />
      </div>

      {/* ── Charts + queue ── */}
      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_1fr]">
        <Card>
          <CardHeader title="Clinical activity" />
          <CardBody>
            <ClinicalTrendChart
              appointments={appointments.data}
              labRequests={labs.data}
              prescriptions={prescriptions.data}
            />
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Today's queue" />
          <CardBody className="p-0">
            <StatusTable
              columns={[
                { key: "patient_name",   label: "Patient" },
                { key: "reason",         label: "Reason" },
                {
                  key: "scheduled_start",
                  label: "Time",
                  render: (row) => formatDateTime(row.scheduled_start),
                },
                { key: "status", label: "Status", status: true },
              ]}
              emptyTitle="No appointments in queue"
              rows={appointments.data || []}
            />
          </CardBody>
        </Card>
      </div>
    </>
  );
}