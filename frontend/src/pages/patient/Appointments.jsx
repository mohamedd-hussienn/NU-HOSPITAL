// import { useMemo, useState } from "react";
// import { useMutation, useQueryClient } from "@tanstack/react-query";
// import { useForm } from "react-hook-form";

// import { clinicApi } from "../../api/clinic";
// import StatusTable from "../../components/dashboard/StatusTable";
// import PageHeader from "../../components/layout/PageHeader";
// import Button from "../../components/ui/Button";
// import { Card, CardBody, CardHeader } from "../../components/ui/Card";
// import { Field, Input, Select } from "../../components/ui/Field";
// import Notice from "../../components/ui/Notice";
// import { useAppointments, useDoctors, usePatients } from "../../hooks/useAppData";
// import { apiErrorMessage } from "../../utils/api";
// import { formatDateTime } from "../../utils/format";

// function addMinutes(datetimeLocal, minutes) {
//   const date = new Date(datetimeLocal);
//   date.setMinutes(date.getMinutes() + minutes);
//   return date.toISOString();
// }

// export default function PatientAppointments() {
//   const queryClient = useQueryClient();
//   const doctors = useDoctors();
//   const patients = usePatients();
//   const appointments = useAppointments();
//   const [specialty, setSpecialty] = useState("");
//   const patient = patients.data?.[0];
//   const { register, handleSubmit, formState, reset } = useForm({
//     defaultValues: { doctor: "", scheduled_start: "", reason: "" }
//   });

//   const specialties = useMemo(() => {
//     const specMap = new Map();
//     (doctors.data || []).forEach((doctor) => {
//       if (doctor.specialty) {
//         specMap.set(doctor.specialty, doctor.specialty_display);
//       }
//     });
//     return Array.from(specMap.entries());
//   }, [doctors.data]);

//   const filteredDoctors = specialty ? (doctors.data || []).filter((doctor) => doctor.specialty === specialty) : doctors.data || [];

//   const mutation = useMutation({
//     mutationFn: (values) =>
//       clinicApi.createAppointment({
//         patient: patient.id,
//         doctor: values.doctor,
//         scheduled_start: new Date(values.scheduled_start).toISOString(),
//         scheduled_end: addMinutes(values.scheduled_start, 30),
//         reason: values.reason
//       }),
//     onSuccess: () => {
//       reset();
//       setSpecialty("");
//       queryClient.invalidateQueries({ queryKey: ["appointments"] });
//     }
//   });

//   const isFormLoading = doctors.isLoading || patients.isLoading || mutation.isPending;
//   const isDoctorsError = doctors.isError;
//   const isPatientsError = patients.isError;

//   return (
//     <>
//       <PageHeader title="Book appointments" description="Choose a specialty, select an available doctor, and schedule your visit." />
//       <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
//         <Card>
//           <CardHeader title="New appointment" />
//           <CardBody>
//             <form className="space-y-4" onSubmit={handleSubmit((values) => mutation.mutate(values))}>
//               {mutation.error && <Notice tone="rose">{apiErrorMessage(mutation.error)}</Notice>}
//               {isPatientsError && <Notice tone="rose">Failed to load patient data. Please refresh the page.</Notice>}
//               {isDoctorsError && <Notice tone="rose">Failed to load doctors. Please refresh the page.</Notice>}
              
//               <Field label="Specialty">
//                 <Select 
//                   value={specialty} 
//                   onChange={(event) => setSpecialty(event.target.value)}
//                   disabled={doctors.isLoading || isDoctorsError}
//                 >
//                   <option value="">{doctors.isLoading ? "Loading specialties..." : "All specialties"}</option>
//                   {specialties.map(([spec, display]) => (
//                     <option key={spec} value={spec}>
//                       {display}
//                     </option>
//                   ))}
//                 </Select>
//               </Field>
              
//               <Field error={formState.errors.doctor?.message} label="Doctor">
//                 <Select 
//                   {...register("doctor", { required: "Doctor is required" })} 
//                   error={formState.errors.doctor}
//                   disabled={doctors.isLoading || isDoctorsError || specialty === ""}
//                 >
//                   <option value="">
//                     {doctors.isLoading ? "Loading doctors..." : filteredDoctors.length === 0 ? "No doctors available" : "Select doctor"}
//                   </option>
//                   {filteredDoctors.map((doctor) => (
//                     <option key={doctor.id} value={doctor.id}>
//                       {doctor.doctor_name} · {doctor.specialty_display}
//                     </option>
//                   ))}
//                 </Select>
//               </Field>
              
//               <Field error={formState.errors.scheduled_start?.message} label="Date and time">
//                 <Input
//                   {...register("scheduled_start", { required: "Date and time are required" })}
//                   error={formState.errors.scheduled_start}
//                   type="datetime-local"
//                   disabled={isFormLoading}
//                 />
//               </Field>
              
//               <Field error={formState.errors.reason?.message} label="Reason">
//                 <Input 
//                   {...register("reason", { required: "Reason is required" })} 
//                   error={formState.errors.reason}
//                   disabled={isFormLoading}
//                 />
//               </Field>
              
//               <Button 
//                 className="w-full" 
//                 disabled={!patient || isFormLoading || isDoctorsError || isPatientsError} 
//                 loading={mutation.isPending} 
//                 type="submit"
//               >
//                 {mutation.isPending ? "Booking..." : "Book appointment"}
//               </Button>
//             </form>
//           </CardBody>
//         </Card>
//         <Card>
//           <CardHeader title="My appointments" />
//           <CardBody className="p-0">
//             {appointments.isLoading ? (
//               <div className="flex items-center justify-center py-8 text-gray-500">
//                 Loading appointments...
//               </div>
//             ) : appointments.isError ? (
//               <Notice tone="rose" className="m-4">
//                 Failed to load appointments
//               </Notice>
//             ) : (
//               <StatusTable
//                 columns={[
//                   { key: "doctor_name", label: "Doctor" },
//                   { key: "reason", label: "Reason" },
//                   { key: "scheduled_start", label: "When", render: (row) => formatDateTime(row.scheduled_start) },
//                   { key: "status", label: "Status", status: true }
//                 ]}
//                 emptyTitle="No appointments yet"
//                 rows={appointments.data || []}
//               />
//             )}
//           </CardBody>
//         </Card>
//       </div>
//     </>
//   );
// }
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";

import { clinicApi } from "../../api/clinic";
import StatusTable from "../../components/dashboard/StatusTable";
import PageHeader from "../../components/layout/PageHeader";
import Button from "../../components/ui/Button";
import { Card, CardBody, CardHeader } from "../../components/ui/Card";
import { Field, Input, Select } from "../../components/ui/Field";
import Notice from "../../components/ui/Notice";
import { useAppointments, useDoctors, usePatients } from "../../hooks/useAppData";
import { apiErrorMessage } from "../../utils/api";
import { formatDateTime } from "../../utils/format";

function addMinutes(datetimeLocal, minutes) {
  const date = new Date(datetimeLocal);
  date.setMinutes(date.getMinutes() + minutes);
  return date.toISOString();
}

export default function PatientAppointments() {
  const queryClient  = useQueryClient();
  const doctors      = useDoctors();
  const patients     = usePatients();
  const appointments = useAppointments();
  const patient      = patients.data?.[0];

  const { register, handleSubmit, formState, reset } = useForm({
    defaultValues: { doctor: "", scheduled_start: "", reason: "" },
  });

  const mutation = useMutation({
    mutationFn: (values) =>
      clinicApi.createAppointment({
        patient:          patient.id,
        doctor:           values.doctor,
        scheduled_start:  new Date(values.scheduled_start).toISOString(),
        scheduled_end:    addMinutes(values.scheduled_start, 30),
        reason:           values.reason,
      }),
    onSuccess: () => {
      reset();
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
    },
  });

  const isFormLoading   = doctors.isLoading || patients.isLoading || mutation.isPending;
  const isDoctorsError  = doctors.isError;
  const isPatientsError = patients.isError;

  // Only doctors returned by the backend are shown — no client-side filtering
  const availableDoctors = doctors.data || [];

  return (
    <>
      <PageHeader title="Book appointments" />
      <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">

        <Card>
          <CardHeader title="New appointment" />
          <CardBody>
            <form className="space-y-4" onSubmit={handleSubmit((values) => mutation.mutate(values))}>
              {mutation.error    && <Notice tone="rose">{apiErrorMessage(mutation.error)}</Notice>}
              {isPatientsError   && <Notice tone="rose">Failed to load patient data. Please refresh.</Notice>}
              {isDoctorsError    && <Notice tone="rose">Failed to load doctors. Please refresh.</Notice>}

              {/* ── Doctor — straight list from backend, no specialty filter ── */}
              <Field error={formState.errors.doctor?.message} label="Doctor">
                <Select
                  {...register("doctor", { required: "Doctor is required" })}
                  error={formState.errors.doctor}
                  disabled={doctors.isLoading || isDoctorsError}
                >
                  <option value="">
                    {doctors.isLoading
                      ? "Loading doctors…"
                      : availableDoctors.length === 0
                      ? "No doctors available"
                      : "Select a doctor"}
                  </option>
                  {availableDoctors.map((doctor) => (
                    <option key={doctor.id} value={doctor.id}>
                      {doctor.doctor_name}
                    </option>
                  ))}
                </Select>
              </Field>

              <Field error={formState.errors.scheduled_start?.message} label="Date and time">
                <Input
                  {...register("scheduled_start", { required: "Date and time are required" })}
                  error={formState.errors.scheduled_start}
                  type="datetime-local"
                  disabled={isFormLoading}
                />
              </Field>

              <Field error={formState.errors.reason?.message} label="Reason">
                <Input
                  {...register("reason", { required: "Reason is required" })}
                  error={formState.errors.reason}
                  disabled={isFormLoading}
                />
              </Field>

              <Button
                className="w-full"
                disabled={!patient || isFormLoading || isDoctorsError || isPatientsError}
                loading={mutation.isPending}
                type="submit"
              >
                {mutation.isPending ? "Booking…" : "Book appointment"}
              </Button>
            </form>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="My appointments" />
          <CardBody className="p-0">
            {appointments.isLoading ? (
              <div className="flex items-center justify-center py-8 text-slate-500">
                Loading appointments…
              </div>
            ) : appointments.isError ? (
              <Notice tone="rose" className="m-4">Failed to load appointments</Notice>
            ) : (
              <StatusTable
                columns={[
                  { key: "doctor_name",     label: "Doctor" },
                  { key: "reason",          label: "Reason" },
                  { key: "scheduled_start", label: "When",   render: (row) => formatDateTime(row.scheduled_start) },
                  { key: "status",          label: "Status", status: true },
                ]}
                emptyTitle="No appointments yet"
                rows={appointments.data || []}
              />
            )}
          </CardBody>
        </Card>

      </div>
    </>
  );
}