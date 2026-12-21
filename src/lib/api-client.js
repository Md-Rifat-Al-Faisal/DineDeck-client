import { API_URL, getAuthToken } from "@/lib/auth-client";

function isPlainObject(value) {
  return (
    value !== null &&
    typeof value === "object" &&
    !(value instanceof FormData) &&
    !(value instanceof URLSearchParams) &&
    !(value instanceof Blob) &&
    !(value instanceof ArrayBuffer)
  );
}

async function parseJsonSafely(res) {
  const text = await res.text();
  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export async function apiFetch(path, options = {}) {
  const { method = "GET", body, auth = false, headers = {} } = options;
  const url = `${API_URL}${path}`;
  const requestHeaders = { ...headers };
  let requestBody = body;

  if (isPlainObject(body)) {
    if (!requestHeaders["Content-Type"]) {
      requestHeaders["Content-Type"] = "application/json";
    }
    requestBody = JSON.stringify(body);
  }

  if (auth) {
    const token = await getAuthToken();
    if (!token) {
      const err = new Error("Authentication required");
      err.status = 401;
      throw err;
    }
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  let res = await fetch(url, {
    method,
    headers: requestHeaders,
    body: requestBody,
    credentials: "include",
  });

  if (auth && res.status === 401) {
    const refreshedToken = await getAuthToken(true);
    if (refreshedToken) {
      requestHeaders.Authorization = `Bearer ${refreshedToken}`;
      res = await fetch(url, {
        method,
        headers: requestHeaders,
        body: requestBody,
        credentials: "include",
      });
    }
  }

  const data = await parseJsonSafely(res);

  if (!res.ok) {
    const err = new Error(data?.message || "Request failed");
    err.status = res.status;
    err.data = data;
    throw err;
  }

  return data;
}

export function apiGet(path, opts = {}) {
  return apiFetch(path, { ...opts, method: "GET" });
}

export function apiPost(path, body, opts = {}) {
  return apiFetch(path, { ...opts, method: "POST", body });
}

export function apiPatch(path, body, opts = {}) {
  return apiFetch(path, { ...opts, method: "PATCH", body });
}

export function apiDelete(path, opts = {}) {
  return apiFetch(path, { ...opts, method: "DELETE" });
}
