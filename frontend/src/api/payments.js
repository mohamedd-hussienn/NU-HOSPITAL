import { api } from "./axios";

export const paymentsApi = {
  invoices: () => api.get("payments/invoices/").then((res) => res.data),
  payInvoice: (id, payload) => api.post(`payments/invoices/${id}/pay/`, payload).then((res) => res.data),
  transactions: () => api.get("payments/transactions/").then((res) => res.data)
};
