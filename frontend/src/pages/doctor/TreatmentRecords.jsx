
// import { useMemo } from "react";
// import { useMutation, useQueryClient } from "@tanstack/react-query";
// import { useForm } from "react-hook-form";

// import { clinicApi } from "../../api/clinic";
// import StatusTable from "../../components/dashboard/StatusTable";
// import PageHeader from "../../components/layout/PageHeader";
// import Button from "../../components/ui/Button";
// import { Card, CardBody, CardHeader } from "../../components/ui/Card";
// import { Field, Input, Select, Textarea } from "../../components/ui/Field";
// import Notice from "../../components/ui/Notice";
// import FieldVoiceDictationButton from "../../components/voice/FieldVoiceDictationButton";

// import {
//   useAppointments,
//   useDoctors,
//   usePatients,
//   useTreatments,
// } from "../../hooks/useAppData";

// import { useAuthStore } from "../../store/authStore";
// import { apiErrorMessage } from "../../utils/api";
// import { formatDateTime } from "../../utils/format";

// /* ── Quick-select chip options ── */
// const COMPLAINT_CHIPS = [
//   "Toothache",
//   "Sensitivity",
//   "Bleeding gums",
//   "Broken tooth",
//   "Swelling",
//   "Bad breath",
//   "Loose tooth",
//   "Jaw pain",
//   "Cavity check",
// ];

// const PROCEDURE_CHIPS = [
//   "Scaling & polishing",
//   "Filling",
//   "Root canal",
//   "Extraction",
//   "Crown fitting",
//   "X-ray",
//   "Whitening",
//   "Consultation",
//   "Splint",
// ];

// const DIAGNOSIS_CHIPS = [
//   "Dental caries",
//   "Gingivitis",
//   "Periodontitis",
//   "Pulpitis",
//   "Abscess",
//   "Fracture",
//   "Malocclusion",
//   "Dry socket",
// ];

// /* ── Reusable chip row ── */
// function ChipRow({ chips, onSelect }) {
//   return (
//     <div className="flex flex-wrap gap-1.5 pb-1">
//       {chips.map((chip) => (
//         <button
//           key={chip}
//           type="button"
//           onClick={() => onSelect(chip)}
//           className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 transition hover:border-clinic-400 hover:bg-clinic-50 hover:text-clinic-700"
//         >
//           {chip}
//         </button>
//       ))}
//     </div>
//   );
// }

// /* ── Section label ── */
// function SectionLabel({ children }) {
//   return (
//     <p className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-slate-400">
//       {children}
//     </p>
//   );
// }

// export default function DoctorTreatmentRecords() {
//   const queryClient = useQueryClient();
//   const user = useAuthStore((state) => state.user);

//   const doctors = useDoctors();
//   const patients = usePatients();
//   const appointments = useAppointments();
//   const treatments = useTreatments();

//   const doctorProfile = useMemo(
//     () => (doctors.data || []).find((d) => d.user === user?.id),
//     [doctors.data, user?.id]
//   );

//   const {
//     register,
//     handleSubmit,
//     formState,
//     reset,
//     setValue,
//     getValues,
//   } = useForm({
//     defaultValues: {
//       patient: "",
//       appointment: "",
//       chief_complaint: "",
//       diagnosis_summary: "",
//       procedures_performed: "",
//       doctor_notes: "",
//       treatment_plan: "",
//       status: "draft",
//     },
//   });

//   /* ── Chip append helper ── */
//   const appendChip = (field, chip) => {
//     const current = getValues(field);
//     setValue(field, current ? `${current}, ${chip}` : chip, {
//       shouldDirty: true,
//     });
//   };

//   /* ── Dictation append helper ── */
//   const appendDictation = (field, text) => {
//     const current = getValues(field);
//     const trimmed = text.trim();
//     if (!trimmed) return;

//     setValue(field, current ? `${current} ${trimmed}` : trimmed, {
//       shouldDirty: true,
//       shouldValidate: true,
//     });
//   };

//   const createMutation = useMutation({
//     mutationFn: (values) =>
//       clinicApi.createTreatment({
//         ...values,
//         doctor: doctorProfile.id,
//         appointment: values.appointment || null,
//         vitals: {},
//         diagnosis_codes: [],
//       }),
//     onSuccess: () => {
//       reset();
//       queryClient.invalidateQueries({ queryKey: ["treatments"] });
//       queryClient.invalidateQueries({ queryKey: ["emrs"] });
//     },
//   });

//   const signMutation = useMutation({
//     mutationFn: (id) => clinicApi.signTreatment(id),
//     onSuccess: () =>
//       queryClient.invalidateQueries({ queryKey: ["treatments"] }),
//   });

//   return (
//     <>
//       <PageHeader title="Treatment records" />

//       <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">

//         {/* ── FORM ── */}
//         <Card>
//           <CardHeader title="New treatment record" />

//           <CardBody>
//             <form
//               className="space-y-5"
//               onSubmit={handleSubmit((v) => createMutation.mutate(v))}
//             >
//               {createMutation.error && (
//                 <Notice tone="rose">
//                   {apiErrorMessage(createMutation.error)}
//                 </Notice>
//               )}

//               {/* ── VISIT INFO ── */}
//               <div className="space-y-3">
//                 <SectionLabel>Visit info</SectionLabel>

//                 <Field label="Patient">
//                   <Select
//                     {...register("patient", { required: "Patient is required" })}
//                   >
//                     <option value="">Select patient</option>
//                     {(patients.data || []).map((p) => (
//                       <option key={p.id} value={p.id}>
//                         {p.full_name} · {p.medical_record_number}
//                       </option>
//                     ))}
//                   </Select>
//                 </Field>

//                 <Field label="Appointment">
//                   <Select {...register("appointment")}>
//                     <option value="">No appointment link</option>
//                     {(appointments.data || []).map((a) => (
//                       <option key={a.id} value={a.id}>
//                         {a.patient_name} ·{" "}
//                         {formatDateTime(a.scheduled_start)}
//                       </option>
//                     ))}
//                   </Select>
//                 </Field>
//               </div>

//               <hr />

//               {/* ── CHIEF COMPLAINT ── */}
//               <div className="space-y-3">
//                 <SectionLabel>Complaint</SectionLabel>

//                 <Field label="Chief complaint">
//                   <div className="flex items-center gap-2">
//                     <ChipRow
//                       chips={COMPLAINT_CHIPS}
//                       onSelect={(c) =>
//                         appendChip("chief_complaint", c)
//                       }
//                     />

//                     <FieldVoiceDictationButton
//                       onTranscript={(text) =>
//                         appendDictation("chief_complaint", text)
//                       }
//                     />
//                   </div>

//                   <Input
//                     {...register("chief_complaint", {
//                       required: "Chief complaint is required",
//                     })}
//                     placeholder="Type or speak..."
//                   />
//                 </Field>
//               </div>

//               <hr />

//               {/* ── DIAGNOSIS ── */}
//               <div className="space-y-3">
//                 <SectionLabel>Diagnosis</SectionLabel>
                

//                 <Field label="Diagnosis">
                  
//                   <div className="flex items-center gap-2">
//                     <ChipRow
//                       chips={DIAGNOSIS_CHIPS}
//                       onSelect={(c) =>
//                         appendChip("diagnosis_summary", c)
//                       }
//                     />

//                     <FieldVoiceDictationButton
//                       onTranscript={(text) =>
//                         appendDictation("diagnosis_summary", text)
//                       }
//                     />
//                   </div>

//                   <Textarea
//                     {...register("diagnosis_summary", {
//                       required: "Diagnosis is required",
//                     })}
//                     placeholder="Type or speak..."
//                     rows={2}
//                   />
//                 </Field>
//               </div>

//               <hr />

//               {/* ── PROCEDURES ── */}
//               <div className="space-y-3">
//                 <SectionLabel>Procedures</SectionLabel>

//                 <Field label="Procedures performed">
//                   <div className="flex items-center gap-2">
//                     <ChipRow
//                       chips={PROCEDURE_CHIPS}
//                       onSelect={(c) =>
//                         appendChip("procedures_performed", c)
//                       }
//                     />

//                     <FieldVoiceDictationButton
//                       onTranscript={(text) =>
//                         appendDictation(
//                           "procedures_performed",
//                           text
//                         )
//                       }
//                     />
//                   </div>

//                   <Textarea
//                     {...register("procedures_performed")}
//                     placeholder="Type or speak..."
//                     rows={2}
//                   />
//                 </Field>
//               </div>

//               <hr />

//               {/* ── TREATMENT PLAN ── */}
//               <Field label="Treatment plan">
//                 <Textarea {...register("treatment_plan")}
//                  placeholder="Type or speak..."
//                  rows={2} />
//               </Field>

//               <hr />

//               {/* ── DOCTOR NOTES ── */}
//               <Field label="Doctor notes">
//                 <FieldVoiceDictationButton
//                   onTranscript={(text) =>
//                     appendDictation("doctor_notes", text)
//                   }
//                 />

//                 <Textarea {...register("doctor_notes")}
//                  placeholder="Type or speak..."
//                  rows={2} />
//               </Field>

//               <hr />

//               {/* ── STATUS ── */}
//               <Field label="Status">
//                 <Select {...register("status")}>
//                   <option value="draft">Draft</option>
//                   <option value="signed">Signed</option>
//                 </Select>
//               </Field>

//               <Button
//                 className="w-full"
//                 loading={createMutation.isPending}
//                 disabled={!doctorProfile}
//                 type="submit"
//               >
//                 Save treatment
//               </Button>
//             </form>
//           </CardBody>
//         </Card>

//         {/* ── TABLE ── */}
//         <Card>
//           <CardHeader title="Treatment list" />
//           <CardBody className="p-0">
//             <StatusTable
//               columns={[
//                 { key: "patient_name", label: "Patient" },
//                 { key: "chief_complaint", label: "Complaint" },
//                 {
//                   key: "visit_datetime",
//                   label: "Visit",
//                   render: (row) => formatDateTime(row.visit_datetime),
//                 },
//                 { key: "status", label: "Status", status: true },
//                 {
//                   key: "actions",
//                   label: "Actions",
//                   render: (row) =>
//                     row.status !== "signed" ? (
//                       <Button
//                         loading={signMutation.isPending}
//                         onClick={() =>
//                           signMutation.mutate(row.id)
//                         }
//                         variant="subtle"
//                       >
//                         Sign
//                       </Button>
//                     ) : (
//                       <span className="text-xs text-slate-400">
//                         Signed
//                       </span>
//                     ),
//                 },
//               ]}
//               emptyTitle="No treatment records"
//               rows={treatments.data || []}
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
import FieldVoiceDictationButton from "../../components/voice/FieldVoiceDictationButton";

import {
  useAppointments,
  useDoctors,
  usePatients,
  useTreatments,
} from "../../hooks/useAppData";

import { useAuthStore } from "../../store/authStore";
import { apiErrorMessage } from "../../utils/api";
import { formatDateTime } from "../../utils/format";

/* ── Quick-select chip options ── */
const COMPLAINT_CHIPS = [
  "Toothache",
  "Sensitivity",
  "Bleeding gums",
  "Broken tooth",
  "Swelling",
  "Bad breath",
  "Loose tooth",
  "Jaw pain",
  "Cavity check",
];

const PROCEDURE_CHIPS = [
  "Scaling & polishing",
  "Filling",
  "Root canal",
  "Extraction",
  "Crown fitting",
  "X-ray",
  "Whitening",
  "Consultation",
  "Splint",
];

const DIAGNOSIS_CHIPS = [
  "Dental caries",
  "Gingivitis",
  "Periodontitis",
  "Pulpitis",
  "Abscess",
  "Fracture",
  "Malocclusion",
  "Dry socket",
];

/* ── Reusable chip row ── */
function ChipRow({ chips, onSelect }) {
  return (
    <div className="flex flex-wrap gap-1.5 pb-1">
      {chips.map((chip) => (
        <button
          key={chip}
          type="button"
          onClick={() => onSelect(chip)}
          className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 transition hover:border-clinic-400 hover:bg-clinic-50 hover:text-clinic-700"
        >
          {chip}
        </button>
      ))}
    </div>
  );
}

/* ── Section label ── */
function SectionLabel({ children }) {
  return (
    <p className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-slate-400">
      {children}
    </p>
  );
}

export default function DoctorTreatmentRecords() {
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);

  const doctors = useDoctors();
  const patients = usePatients();
  const appointments = useAppointments();
  const treatments = useTreatments();

  const doctorProfile = useMemo(
    () => (doctors.data || []).find((d) => d.user === user?.id),
    [doctors.data, user?.id]
  );

  const {
    register,
    handleSubmit,
    formState,
    reset,
    setValue,
    getValues,
  } = useForm({
    defaultValues: {
      patient: "",
      appointment: "",
      chief_complaint: "",
      diagnosis_summary: "",
      procedures_performed: "",
      treatment_plan: "",
      doctor_notes: "",
      status: "draft",
    },
  });

  /* ── Helpers ── */
  const appendChip = (field, chip) => {
    const current = getValues(field);
    setValue(field, current ? `${current}, ${chip}` : chip, {
      shouldDirty: true,
    });
  };

  const appendDictation = (field, text) => {
    const current = getValues(field);
    const trimmed = text.trim();
    if (!trimmed) return;

    setValue(field, current ? `${current} ${trimmed}` : trimmed, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  /* ── Mutations ── */
  const createMutation = useMutation({
    mutationFn: (values) =>
      clinicApi.createTreatment({
        ...values,
        doctor: doctorProfile.id,
        appointment: values.appointment || null,
        vitals: {},
        diagnosis_codes: [],
      }),
    onSuccess: () => {
      reset();
      queryClient.invalidateQueries({ queryKey: ["treatments"] });
      queryClient.invalidateQueries({ queryKey: ["emrs"] });
    },
  });

  const signMutation = useMutation({
    mutationFn: (id) => clinicApi.signTreatment(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["treatments"] }),
  });

  return (
    <>
      <PageHeader title="Treatment records" />

      <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">

        {/* ── FORM ── */}
        <Card>
          <CardHeader title="New treatment record" />
          <CardBody>
            <form
              className="space-y-5"
              onSubmit={handleSubmit((v) => createMutation.mutate(v))}
            >
              {createMutation.error && (
                <Notice tone="rose">
                  {apiErrorMessage(createMutation.error)}
                </Notice>
              )}

              {/* VISIT INFO */}
              <div className="space-y-3">
                <SectionLabel>Visit info</SectionLabel>

                <Field label="Patient">
                  <Select {...register("patient", { required: true })}>
                    <option value="">Select patient</option>
                    {(patients.data || []).map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.full_name} · {p.medical_record_number}
                      </option>
                    ))}
                  </Select>
                </Field>

                <Field label="Appointment">
                  <Select {...register("appointment")}>
                    <option value="">No appointment</option>
                    {(appointments.data || []).map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.patient_name} ·{" "}
                        {formatDateTime(a.scheduled_start)}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>

              <hr />

              {/* CHIEF COMPLAINT */}
              <Field label="Chief complaint">
                <div className="flex items-center gap-2">
                  <ChipRow
                    chips={COMPLAINT_CHIPS}
                    onSelect={(c) =>
                      appendChip("chief_complaint", c)
                    }
                  />

                  <FieldVoiceDictationButton
                    onTranscript={(text) =>
                      appendDictation("chief_complaint", text)
                    }
                  />
                </div>

                <Input
                  {...register("chief_complaint", {
                    required: true,
                  })}
                  placeholder="Type or speak..."
                />
              </Field>

              <hr />

              {/* DIAGNOSIS */}
              <Field label="Diagnosis">
                <div className="flex items-center gap-2">
                  <ChipRow
                    chips={DIAGNOSIS_CHIPS}
                    onSelect={(c) =>
                      appendChip("diagnosis_summary", c)
                    }
                  />

                  <FieldVoiceDictationButton
                    onTranscript={(text) =>
                      appendDictation("diagnosis_summary", text)
                    }
                  />
                </div>

                <Textarea
                  {...register("diagnosis_summary")}
                  rows={2}
                  placeholder="Type or speak..."
                />
              </Field>

              <hr />

              {/* PROCEDURES */}
              <Field label="Procedures performed">
                <div className="flex items-center gap-2">
                  <ChipRow
                    chips={PROCEDURE_CHIPS}
                    onSelect={(c) =>
                      appendChip("procedures_performed", c)
                    }
                  />

                  <FieldVoiceDictationButton
                    onTranscript={(text) =>
                      appendDictation(
                        "procedures_performed",
                        text
                      )
                    }
                  />
                </div>

                <Textarea
                  {...register("procedures_performed")}
                  placeholder="Type or speak..."
                  rows={2}
                  placeholder="Type or speak..."
                />
              </Field>

              <hr />

              {/* TREATMENT PLAN (FIXED - ADDED MIC) */}
              <Field label="Treatment plan">
                <div className="flex items-center gap-2">
                  <FieldVoiceDictationButton
                    onTranscript={(text) =>
                      appendDictation("treatment_plan", text)
                    }
                  />
                </div>

                <Textarea
                  {...register("treatment_plan")}
                  placeholder="Type or speak..."  
                  rows={2}
                  placeholder="Next steps, follow-up..."
                />
              </Field>

              <hr />

              {/* DOCTOR NOTES */}
              <Field label="Doctor notes">
                <div className="flex items-center gap-2">
                  <FieldVoiceDictationButton
                    onTranscript={(text) =>
                      appendDictation("doctor_notes", text)
                    }
                  />
                </div>

                <Textarea
                  {...register("doctor_notes")}
                  placeholder="Type or import notes..."  
                  rows={2}
                />
              </Field>

              <hr />

              {/* STATUS */}
              <Field label="Status">
                <Select {...register("status")}>
                  <option value="draft">Draft</option>
                  <option value="signed">Signed</option>
                </Select>
              </Field>

              <Button
                className="w-full"
                loading={createMutation.isPending}
                disabled={!doctorProfile}
                type="submit"
              >
                Save treatment
              </Button>
            </form>
          </CardBody>
        </Card>

        {/* TABLE */}
        <Card>
          <CardHeader title="Treatment list" />
          <CardBody className="p-0">
            <StatusTable
              columns={[
                { key: "patient_name", label: "Patient" },
                { key: "chief_complaint", label: "Complaint" },
                {
                  key: "visit_datetime",
                  label: "Visit",
                  render: (row) =>
                    formatDateTime(row.visit_datetime),
                },
                { key: "status", label: "Status", status: true },
                {
                  key: "actions",
                  label: "Actions",
                  render: (row) =>
                    row.status !== "signed" ? (
                      <Button
                        loading={signMutation.isPending}
                        onClick={() =>
                          signMutation.mutate(row.id)
                        }
                        variant="subtle"
                      >
                        Sign
                      </Button>
                    ) : (
                      <span className="text-xs text-slate-400">
                        Signed
                      </span>
                    ),
                },
              ]}
              emptyTitle="No treatment records"
              rows={treatments.data || []}
            />
          </CardBody>
