import { useState } from "react";
import { X } from "lucide-react";

import PageHeader from "../../components/layout/PageHeader";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import { Card, CardBody, CardHeader } from "../../components/ui/Card";
import EmptyState from "../../components/ui/EmptyState";
import { useEmrs, useTreatments } from "../../hooks/useAppData";
import { formatDateTime } from "../../utils/format";

export default function PatientEMR() {
  const [selectedTreatment, setSelectedTreatment] = useState(null);
  const emrs = useEmrs();
  const treatments = useTreatments();
  const emr = emrs.data?.[0];

  return (
    <>
      <PageHeader title="Electronic Medical Record" description="A long-term health profile separate from individual visit treatment records." />
      {!emr ? (
        <EmptyState title="No EMR available" />
      ) : (
        <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
          <Card>
            <CardHeader description={`MRN ${emr.patient_mrn}`} title={emr.patient_name} />
            <CardBody className="space-y-5">
              {[
                ["Chronic diseases", emr.chronic_diseases],
                ["Allergies", emr.allergies],
                ["Ongoing conditions", emr.ongoing_conditions],
                ["Current medications", emr.current_medications],
                ["Risk factors", emr.risk_factors]
              ].map(([label, values]) => (
                <div key={label}>
                  <p className="text-sm font-semibold text-slate-700">{label}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {values?.length ? values.map((value) => <Badge key={value}>{value}</Badge>) : <span className="text-sm text-slate-500">None recorded</span>}
                  </div>
                </div>
              ))}
              <div>
                <p className="text-sm font-semibold text-slate-700">Medical history</p>
                <p className="mt-2 text-sm leading-6 text-slate-600">{emr.medical_history || "No history recorded."}</p>
              </div>
            </CardBody>
          </Card>
          <Card>
            <CardHeader title="Treatment records" />
            <CardBody className="space-y-4">
              {treatments.data?.length ? (
                treatments.data.map((record) => (
                  <article className="rounded-lg border border-slate-200 p-4" key={record.id}>
                    <button
                      type="button"
                      className="w-full text-left"
                      onClick={() => setSelectedTreatment(record)}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h3 className="font-semibold text-slate-950">{record.chief_complaint}</h3>
                          <p className="mt-1 text-sm text-slate-500">{formatDateTime(record.visit_datetime)} · {record.doctor_name}</p>
                        </div>
                        <Badge>{record.status}</Badge>
                      </div>
                      <p className="mt-3 text-sm leading-6 text-slate-600">{record.diagnosis_summary}</p>
                      <div className="mt-4">
                        <Button variant="subtle">View details</Button>
                      </div>
                    </button>
                  </article>
                ))
              ) : (
                <EmptyState title="No treatment records" />
              )}
            </CardBody>
          </Card>
        </div>
      )}

      {selectedTreatment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="max-h-[90vh] w-full max-w-4xl overflow-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-slate-950">{selectedTreatment.chief_complaint}</h2>
                <p className="mt-1 text-sm text-slate-500">
                  {formatDateTime(selectedTreatment.visit_datetime)} · {selectedTreatment.doctor_name}
                </p>
              </div>
              <button
                type="button"
                className="rounded-full border border-slate-200 bg-slate-50 p-2 text-slate-600 hover:bg-slate-100"
                onClick={() => setSelectedTreatment(null)}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
              <div className="space-y-4">
                <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-sm font-semibold text-slate-700">Diagnosis</p>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{selectedTreatment.diagnosis_summary || "No diagnosis recorded."}</p>
                </section>

                <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-sm font-semibold text-slate-700">Treatment plan</p>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{selectedTreatment.treatment_plan || "No treatment plan recorded."}</p>
                </section>

                <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-sm font-semibold text-slate-700">Doctor notes</p>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{selectedTreatment.doctor_notes || "No notes recorded."}</p>
                </section>
              </div>

              <div className="space-y-4">
                <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-sm font-semibold text-slate-700">Status</p>
                  <div className="mt-2">
                    <Badge>{selectedTreatment.status}</Badge>
                  </div>
                </section>

                <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-sm font-semibold text-slate-700">Record details</p>
                  <dl className="mt-2 space-y-2 text-sm text-slate-600">
                    <div className="flex justify-between gap-4">
                      <dt className="font-medium text-slate-700">Visited</dt>
                      <dd>{formatDateTime(selectedTreatment.visit_datetime)}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="font-medium text-slate-700">Doctor</dt>
                      <dd>{selectedTreatment.doctor_name}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="font-medium text-slate-700">Complaint</dt>
                      <dd>{selectedTreatment.chief_complaint}</dd>
                    </div>
                  </dl>
                </section>

                <div className="flex justify-end">
                  <Button variant="secondary" onClick={() => setSelectedTreatment(null)}>
                    Close
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
