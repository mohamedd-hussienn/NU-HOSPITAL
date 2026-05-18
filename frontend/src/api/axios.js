import axios from "axios";

import { useAuthStore } from "../store/authStore";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api/v1/";

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20_000
});

let refreshPromise = null;

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const status = error.response?.status;
    const refresh = useAuthStore.getState().refreshToken;

    if (status === 401 && refresh && !original?._retry) {
      original._retry = true;
      refreshPromise ??= axios
        .post(`${API_BASE_URL}auth/token/refresh/`, { refresh })
        .then((response) => {
          useAuthStore.getState().setSession({ access: response.data.access });
          return response.data.access;
        })
        .finally(() => {
          refreshPromise = null;
        });
      const access = await refreshPromise;
      original.headers.Authorization = `Bearer ${access}`;
      return api(original);
    }

    if (status === 401) {
      useAuthStore.getState().logout();
    }
    return Promise.reject(error);
  }
);
