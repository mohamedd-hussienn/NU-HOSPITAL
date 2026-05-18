// import { useMutation, useQueryClient } from "@tanstack/react-query";
// import { useForm } from "react-hook-form";

// import { clinicApi } from "../../api/clinic";
// import StatusTable from "../../components/dashboard/StatusTable";
// import PageHeader from "../../components/layout/PageHeader";
// import Button from "../../components/ui/Button";
// import { Card, CardBody, CardHeader } from "../../components/ui/Card";
// import { Field, Input, Select, Textarea } from "../../components/ui/Field";
// import Notice from "../../components/ui/Notice";
// import { usePrescriptions, useTreatments } from "../../hooks/useAppData";
// import { apiErrorMessage } from "../../utils/api";
// import { formatDateTime } from "../../utils/format";

// export default function DoctorPrescriptions() {
//   const queryClient = useQueryClient();
//   const treatments = useTreatments();
//   const prescriptions = usePrescriptions();
//   const { register, handleSubmit, formState, reset } = useForm({
//     defaultValues: {
//       treatment_record: "",
//       medication_name: "",
//       strength: "",
//       dosage: "",
//       frequency: "",
//       duration_days: 7,
//       quantity: 1,
//       instructions: "",
//       notes: ""
//     }
//   });

//   const mutation = useMutation({
//     mutationFn: (values) =>
//       clinicApi.createPrescription({
//         treatment_record: values.treatment_record,
//         notes: values.notes,
//         items: [
//           {
//             medication_name: values.medication_name,
//             strength: values.strength,
//             dosage: values.dosage,
//             frequency: values.frequency,
//             duration_days: Number(values.duration_days),
//             quantity: Number(values.quantity),
//             instructions: values.instructions,
//             generic_name: "",
//             route: "",
//             substitution_allowed: true,
//             refills: 0
//           }
//         ]
//       }),
//     onSuccess: () => {
//       reset();
//       queryClient.invalidateQueries({ queryKey: ["prescriptions"] });
//       queryClient.invalidateQueries({ queryKey: ["fulfillments"] });
//     }
//   });

//   return (
//     <>
//       <PageHeader title="Prescriptions" description="Create medication outputs from signed treatment records." />
//       <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
//         <Card>
//           <CardHeader title="New prescription" />
//           <CardBody>
//             <form className="space-y-4" onSubmit={handleSubmit((values) => mutation.mutate(values))}>
//               {mutation.error && <Notice tone="rose">{apiErrorMessage(mutation.error)}</Notice>}
//               <Field error={formState.errors.treatment_record?.message} label="Signed treatment">
//                 <Select {...register("treatment_record", { required: "Treatment record is required" })} error={formState.errors.treatment_record}>
//                   <option value="">Select treatment</option>
//                   {(treatments.data || [])
//                     .filter((record) => record.status === "signed" || record.status === "amended")
//                     .map((record) => (
//                       <option key={record.id} value={record.id}>
//                         {record.patient_name} · {record.chief_complaint}
//                       </option>
//                     ))}
//                 </Select>
//               </Field>
//               <Field error={formState.errors.medication_name?.message} label="Medication">
//                 <Input {...register("medication_name", { required: "Medication is required" })} error={formState.errors.medication_name} />
//               </Field>
//               <div className="grid gap-4 sm:grid-cols-2">
//                 <Field label="Strength">
//                   <Input {...register("strength")} />
//                 </Field>
//                 <Field label="Dosage">
//                   <Input {...register("dosage")} />
//                 </Field>
//                 <Field label="Frequency">
//                   <Input {...register("frequency")} />
//                 </Field>
//                 <Field label="Duration days">
//                   <Input {...register("duration_days")} min="1" type="number" />
//                 </Field>
//                 <Field label="Quantity">
//                   <Input {...register("quantity")} min="1" type="number" />
//                 </Field>
//               </div>
//               <Field label="Instructions">
//                 <Textarea {...register("instructions")} />
//               </Field>
//               <Field label="Notes">
//                 <Textarea {...register("notes")} />
//               </Field>
//               <Button className="w-full" loading={mutation.isPending} type="submit">
//                 Mark ready for external pharmacy
//               </Button>
//             </form>
//           </CardBody>
//         </Card>
//         <Card>
//           <CardHeader title="Issued prescriptions" />
//           <CardBody className="p-0">
//             <StatusTable
//               columns={[
//                 { key: "patient_name", label: "Patient" },
//                 { key: "doctor_name", label: "Doctor" },
//                 { key: "issued_at", label: "Issued", render: (row) => formatDateTime(row.issued_at) },
//                 { key: "status", label: "Status", status: true }
//               ]}
//               emptyTitle="No prescriptions issued"
//               rows={prescriptions.data || []}
//             />
//           </CardBody>
//         </Card>
//       </div>
//     </>
//   );
// }
import { useMemo } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";

import { clinicApi } from "../../api/clinic";
import StatusTable from "../../components/dashboard/StatusTable";
import PageHeader from "../../components/layout/PageHeader";
import Button from "../../components/ui/Button";
import { Card, CardBody, CardHeader } from "../../components/ui/Card";
import { Field, Input, Select, Textarea } from "../../components/ui/Field";
import Notice from "../../components/ui/Notice";
import { usePrescriptions, useTreatments } from "../../hooks/useAppData";
import { apiErrorMessage } from "../../utils/api";
import { formatDateTime } from "../../utils/format";

export default function DoctorPrescriptions() {
  const queryClient = useQueryClient();

  const treatments = useTreatments();
  const prescriptions = usePrescriptions();

  const signedTreatments = useMemo(
    () =>
      (treatments.data || []).filter(
        (record) =>
          record.status === "signed" || record.status === "amended"
      ),
    [treatments.data]
  );

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState,
    reset
  } = useForm({
    defaultValues: {
      treatment_record: "",
      medication_name: "",
      strength: "",
      dosage: "1 tablet",
      frequency: "Twice daily",
      duration_days: 7,
      quantity: 14,
      instructions: "",
      notes: ""
    }
  });

  const selectedTreatmentId = watch("treatment_record");

  const selectedTreatment = signedTreatments.find(
    (item) => String(item.id) === String(selectedTreatmentId)
  );

  const quickTemplates = [
    {
      label: "Pain Relief",
      values: {
        medication_name: "Ibuprofen",
        strength: "400mg",
        dosage: "1 tablet",
        frequency: "3 times daily",
        duration_days: 5,
        quantity: 15,
        instructions: "Take after meals"
      }
    },
    {
      label: "Antibiotic",
      values: {
        medication_name: "Amoxicillin",
        strength: "500mg",
        dosage: "1 capsule",
        frequency: "3 times daily",
        duration_days: 7,
        quantity: 21,
        instructions: "Complete full course"
      }
    },
    {
      label: "Mouth Wash",
      values: {
        medication_name: "Chlorhexidine",
        strength: "0.12%",
        dosage: "15ml",
        frequency: "Twice daily",
        duration_days: 7,
        quantity: 1,
        instructions: "Do not eat for 30 mins after use"
      }
    }
  ];

  const applyTemplate = (template) => {
    Object.entries(template.values).forEach(([key, value]) => {
      setValue(key, value);
    });
  };

  const mutation = useMutation({
    mutationFn: (values) =>
      clinicApi.createPrescription({
        treatment_record: values.treatment_record,
        notes: values.notes,
        items: [
          {
            medication_name: values.medication_name,
            strength: values.strength,
            dosage: values.dosage,
            frequency: values.frequency,
            duration_days: Number(values.duration_days),
            quantity: Number(values.quantity),
            instructions: values.instructions,
            generic_name: "",
            route: "Oral",
            substitution_allowed: true,
            refills: 0
          }
        ]
      }),

    onSuccess: () => {
      reset();

      queryClient.invalidateQueries({
        queryKey: ["prescriptions"]
      });

      queryClient.invalidateQueries({
        queryKey: ["fulfillments"]
      });
    }
  });

  return (
    <>
      <PageHeader
        title="Prescriptions"
        description="Fast prescription issuing connected directly to treatment records."
      />

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        {/* LEFT SIDE */}
        <Card>
          <CardHeader title="Create prescription" />

          <CardBody>
            <form
              className="space-y-5"
              onSubmit={handleSubmit((values) =>
                mutation.mutate(values)
              )}
            >
              {mutation.error && (
                <Notice tone="rose">
                  {apiErrorMessage(mutation.error)}
                </Notice>
              )}

              {/* TREATMENT LINK */}
              <Field
                label="Treatment record"
                error={formState.errors.treatment_record?.message}
              >
                <Select
                  {...register("treatment_record", {
                    required: "Treatment record is required"
                  })}
                  error={formState.errors.treatment_record}
                >
                  <option value="">Select signed treatment</option>

                  {signedTreatments.map((record) => (
                    <option key={record.id} value={record.id}>
                      {record.patient_name} • {record.chief_complaint}
                    </option>
                  ))}
                </Select>
              </Field>

              {/* SELECTED PATIENT PREVIEW */}
              {selectedTreatment && (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm">
                  <div className="font-semibold text-slate-800">
                    {selectedTreatment.patient_name}
                  </div>

                  <div className="mt-1 text-slate-500">
                    {selectedTreatment.chief_complaint}
                  </div>
                </div>
              )}

              {/* QUICK TEMPLATES */}
              <div>
                <div className="mb-2 text-sm font-medium text-slate-700">
                  Quick templates
                </div>

                <div className="flex flex-wrap gap-2">
                  {quickTemplates.map((template) => (
                    <button
                      key={template.label}
                      type="button"
                      onClick={() => applyTemplate(template)}
                      className="rounded-xl border border-slate-200 px-3 py-2 text-sm transition hover:bg-slate-100"
                    >
                      {template.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* MEDICATION */}
              <Field
                label="Medication"
                error={formState.errors.medication_name?.message}
              >
                <Input
                  placeholder="Ex: Ibuprofen"
                  {...register("medication_name", {
                    required: "Medication is required"
                  })}
                  error={formState.errors.medication_name}
                />
              </Field>

              {/* SIMPLE GRID */}
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Strength">
                  <Input
                    placeholder="500mg"
                    {...register("strength")}
                  />
                </Field>

                <Field label="Dosage">
                  <Input
                    placeholder="1 tablet"
                    {...register("dosage")}
                  />
                </Field>

                <Field label="Frequency">
                  <Input
                    placeholder="Twice daily"
                    {...register("frequency")}
                  />
                </Field>

                <Field label="Duration">
                  <Input
                    type="number"
                    min="1"
                    {...register("duration_days")}
                  />
                </Field>

                <Field label="Quantity">
                  <Input
                    type="number"
                    min="1"
                    {...register("quantity")}
                  />
                </Field>
              </div>

              <Field label="Instructions">
                <Textarea
                  rows={3}
                  placeholder="Special instructions for patient..."
                  {...register("instructions")}
                />
              </Field>

              <Field label="Doctor notes">
                <Textarea
                  rows={2}
                  placeholder="Optional notes..."
                  {...register("notes")}
                />
              </Field>

              <Button
                className="w-full rounded-2xl"
                loading={mutation.isPending}
                type="submit"
              >
                Issue Prescription
              </Button>
            </form>
          </CardBody>
        </Card>

        {/* RIGHT SIDE */}
        <Card>
          <CardHeader title="Recent prescriptions" />

          <CardBody className="p-0">
            <StatusTable
              columns={[
                {
                  key: "patient_name",
                  label: "Patient"
                },
                {
                  key: "doctor_name",
                  label: "Doctor"
                },
                {
                  key: "issued_at",
                  label: "Issued",
                  render: (row) =>
                    formatDateTime(row.issued_at)
                },
                {
                  key: "status",
                  label: "Status",
                  status: true
                }
              ]}
              emptyTitle="No prescriptions issued"
              rows={prescriptions.data || []}
            />
          </CardBody>
        </Card>
      </div>
    </>
  );
}