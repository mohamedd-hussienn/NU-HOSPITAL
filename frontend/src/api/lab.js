import { api } from "./axios";

export const labApi = {
  requests: () => api.get("lab/requests/").then((res) => res.data),
  createRequest: (payload) => api.post("lab/requests/", payload).then((res) => res.data),
  acceptRequest: (id) => api.post(`lab/requests/${id}/accept/`).then((res) => res.data),
  startRequest: (id) => api.post(`lab/requests/${id}/start/`).then((res) => res.data),
  results: () => api.get("lab/results/").then((res) => res.data),
  createResult: (payload) => api.post("lab/results/", payload).then((res) => res.data),
  finalizeResult: (id) => api.post(`lab/results/${id}/finalize/`).then((res) => res.data)
};
