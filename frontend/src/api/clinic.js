import { api } from "./axios";

export const clinicApi = {
  doctors: () => api.get("clinic/doctors/").then((res) => res.data),
  patients: () => api.get("patients/").then((res) => res.data),
  appointments: () => api.get("clinic/appointments/").then((res) => res.data),
  createAppointment: (payload) => api.post("clinic/appointments/", payload).then((res) => res.data),
  updateAppointment: (id, payload) => api.patch(`clinic/appointments/${id}/`, payload).then((res) => res.data),
  emrs: () => api.get("clinic/emrs/").then((res) => res.data),
  emrEvents: () => api.get("clinic/emr-events/").then((res) => res.data),
  treatments: () => api.get("clinic/treatments/").then((res) => res.data),
  createTreatment: (payload) => api.post("clinic/treatments/", payload).then((res) => res.data),
  signTreatment: (id) => api.post(`clinic/treatments/${id}/sign/`).then((res) => res.data),
  prescriptions: () => api.get("clinic/prescriptions/").then((res) => res.data),
  createPrescription: (payload) => api.post("clinic/prescriptions/", payload).then((res) => res.data)
};
