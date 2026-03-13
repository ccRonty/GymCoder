const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const STORAGE_KEY = "gymcodex_auth";

const getStored = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
};

const setStored = (data) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

export const clearStored = () => localStorage.removeItem(STORAGE_KEY);

const refreshAccessToken = async () => {
  const { refreshToken } = getStored();
  if (!refreshToken) return null;

  const res = await fetch(`${API_URL}/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken })
  });

  if (!res.ok) return null;
  const data = await res.json();
  setStored({ accessToken: data.accessToken, refreshToken: data.refreshToken, user: data.user });
  return data.accessToken;
};

export const apiFetch = async (path, options = {}) => {
  const { accessToken } = getStored();
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
    ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {})
  };

  let res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers
  });

  if (res.status === 401) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      const retryHeaders = {
        ...headers,
        Authorization: `Bearer ${newToken}`
      };
      res = await fetch(`${API_URL}${path}`, { ...options, headers: retryHeaders });
    }
  }

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: "Request failed" }));
    throw new Error(error.message || "Request failed");
  }

  return res.json();
};

const toQuery = (params = {}) => {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    qs.set(key, String(value));
  });
  const str = qs.toString();
  return str ? `?${str}` : "";
};

export const loginRequest = (payload) =>
  apiFetch("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload)
  });

export const logoutRequest = (refreshToken) =>
  apiFetch("/auth/logout", {
    method: "POST",
    body: JSON.stringify({ refreshToken })
  });

export const meRequest = () => apiFetch("/auth/me");

export const resourceApi = (base) => ({
  list: (params) => apiFetch(`${base}${toQuery(params)}`),
  create: (payload) =>
    apiFetch(base, {
      method: "POST",
      body: JSON.stringify(payload)
    }),
  update: (id, payload) =>
    apiFetch(`${base}/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload)
    }),
  remove: (id) =>
    apiFetch(`${base}/${id}`, {
      method: "DELETE"
    })
});

export const reportSummary = () => apiFetch("/reports/summary");

export const reportSummaryCsv = async () => {
  const { accessToken } = getStored();
  const res = await fetch(`${API_URL}/reports/summary.csv`, {
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {}
  });
  if (!res.ok) throw new Error("Failed to download report");
  return res.blob();
};

export { getStored, setStored };
