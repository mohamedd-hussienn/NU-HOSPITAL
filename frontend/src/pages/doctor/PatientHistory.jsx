import PageHeader from "../../components/layout/PageHeader";
import { Card, CardBody, CardHeader } from "../../components/ui/Card";
import EmptyState from "../../components/ui/EmptyState";
import { useEmrs, usePatients, useTreatments } from "../../hooks/useAppData";
import { formatDateTime } from "../../utils/format";

export default function DoctorPatientHistory() {
  const patients = usePatients();
  const emrs = useEmrs();
  const treatments = useTreatments();

  return (
    <>
      <PageHeader title="Patient history" description="Assigned patient demographics, long-term EMR profile, and visit records." />
      <div className="grid gap-4">
        {patients.data?.length ? (
          patients.data.map((patient) => {
            const emr = (emrs.data || []).find((item) => item.patient === patient.id);
            const patientTreatments = (treatments.data || []).filter((item) => item.patient === patient.id);
            return (
              <Card key={patient.id}>
                <CardHeader description={`${patient.medical_record_number} · ${patient.sex} · ${patient.blood_type}`} title={patient.full_name} />
                <CardBody className="grid gap-5 lg:grid-cols-[0.8fr_1.2fr]">
                  <div className="space-y-3 text-sm text-slate-600">
                    <p><span className="font-semibold text-slate-800">Allergies:</span> {emr?.allergies?.join(", ") || "None recorded"}</p>
                    <p><span className="font-semibold text-slate-800">Chronic diseases:</span> {emr?.chronic_diseases?.join(", ") || "None recorded"}</p>
                    <p><span className="font-semibold text-slate-800">Ongoing conditions:</span> {emr?.ongoing_conditions?.join(", ") || "None recorded"}</p>
                  </div>
                  <div className="space-y-3">
                    {patientTreatments.length ? (
                      patientTreatments.map((record) => (
                        <div className="rounded-lg bg-slate-50 p-3" key={record.id}>
                          <p className="font-semibold text-slate-900">{record.chief_complaint}</p>
                          <p className="text-xs text-slate-500">{formatDateTime(record.visit_datetime)}</p>
                          <p className="mt-2 text-sm text-slate-600">{record.diagnosis_summary}</p>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-slate-500">No visits recorded.</p>
                    )}
                  </div>
                </CardBody>
              </Card>
            );
          })
        ) : (
          <EmptyState title="No assigned patients" />
        )}
      </div>
    </>
  );
}
