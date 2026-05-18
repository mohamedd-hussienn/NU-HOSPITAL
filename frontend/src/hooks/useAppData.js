import { useQuery } from "@tanstack/react-query";

import { clinicApi } from "../api/clinic";
import { labApi } from "../api/lab";
import { paymentsApi } from "../api/payments";
import { unwrapList } from "../utils/api";

export function usePatients() {
  return useQuery({ queryKey: ["patients"], queryFn: () => clinicApi.patients().then(unwrapList) });
}

export function useDoctors() {
  return useQuery({ queryKey: ["doctors"], queryFn: () => clinicApi.doctors().then(unwrapList) });
}

export function useAppointments() {
  return useQuery({ queryKey: ["appointments"], queryFn: () => clinicApi.appointments().then(unwrapList) });
}

export function useEmrs() {
  return useQuery({ queryKey: ["emrs"], queryFn: () => clinicApi.emrs().then(unwrapList) });
}

export function useTreatments() {
  return useQuery({ queryKey: ["treatments"], queryFn: () => clinicApi.treatments().then(unwrapList) });
}

export function usePrescriptions() {
  return useQuery({ queryKey: ["prescriptions"], queryFn: () => clinicApi.prescriptions().then(unwrapList) });
}

export function useLabRequests() {
  return useQuery({ queryKey: ["lab-requests"], queryFn: () => labApi.requests().then(unwrapList) });
}

export function useLabResults() {
  return useQuery({ queryKey: ["lab-results"], queryFn: () => labApi.results().then(unwrapList) });
}

export function useInvoices() {
  return useQuery({ queryKey: ["invoices"], queryFn: () => paymentsApi.invoices().then(unwrapList) });
}
