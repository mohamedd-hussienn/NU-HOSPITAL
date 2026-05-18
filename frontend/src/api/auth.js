import { api } from "./axios";

export async function login(credentials) {
  const { data } = await api.post("auth/token/", credentials);
  return data;
}

export async function registerPatient(payload) {
  const { data } = await api.post("auth/users/register/", payload);
  return data;
}

export async function getMe() {
  const { data } = await api.get("auth/users/me/");
  return data;
}

export async function updateMe(payload) {
  const { data } = await api.patch("auth/users/me/", payload);
  return data;
}

export async function listUsers() {
  const { data } = await api.get("auth/users/");
  return data;
}

export async function createUser(payload) {
  const { data } = await api.post("auth/users/", payload);
  return data;
}
