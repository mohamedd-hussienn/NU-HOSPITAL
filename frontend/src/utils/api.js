export function unwrapList(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.results)) return payload.results;
  return [];
}

export function apiErrorMessage(error) {
  const data = error?.response?.data;
  if (!data) return error?.message || "Something went wrong";
  if (typeof data === "string") return data;
  if (data.detail) return data.detail;
  const firstKey = Object.keys(data)[0];
  const value = data[firstKey];
  if (Array.isArray(value)) return `${firstKey}: ${value[0]}`;
  if (typeof value === "string") return `${firstKey}: ${value}`;
  return "Request failed";
}
