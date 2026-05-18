import PageHeader from "../../components/layout/PageHeader";
import Badge, { statusTone } from "../../components/ui/Badge";
import { Card, CardBody } from "../../components/ui/Card";
import EmptyState from "../../components/ui/EmptyState";
import { usePrescriptions } from "../../hooks/useAppData";
import { formatDateTime, humanize } from "../../utils/format";

export default function PatientPrescriptions() {
  const prescriptions = usePrescriptions();

  return (
    <>
      <PageHeader title="Prescriptions" description="Medication plans issued from signed treatment records." />
      <div className="grid gap-4">
        {prescriptions.data?.length ? (
          prescriptions.data.map((prescription) => (
            <Card key={prescription.id}>
              <CardBody>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-950">{prescription.doctor_name}</p>
                    <p className="mt-1 text-sm text-slate-500">{formatDateTime(prescription.issued_at)}</p>
                  </div>
                  <Badge tone={statusTone(prescription.status)}>{humanize(prescription.status)}</Badge>
                </div>
                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  {prescription.items?.map((item) => (
                    <div className="rounded-lg bg-slate-50 p-4" key={item.id}>
                      <p className="font-semibold text-slate-900">{item.medication_name} {item.strength}</p>
                      <p className="mt-1 text-sm text-slate-500">{item.dosage} · {item.frequency} · {item.duration_days} days</p>
                      <p className="mt-2 text-sm text-slate-600">{item.instructions || "No extra instructions."}</p>
                    </div>
                  ))}
                </div>
              </CardBody>
            </Card>
          ))
        ) : (
          <EmptyState title="No prescriptions issued" />
        )}
      </div>
    </>
  );
}
