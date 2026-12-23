import { API_URL, getAuthToken } from "@/lib/auth-client";

const DEFAULT_GET_TIMEOUT_MS = 20000;
const DEFAULT_MUTATION_TIMEOUT_MS = 30000;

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

async function parseJsonResponse(res, expectJson = true) {
  const text = await res.text();
  if (!text) {
    if (res.ok && res.status !== 204 && expectJson) {
      throw new Error("Server returned an unexpected empty response.");
    }
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    if (res.ok && expectJson) {
      throw new Error("Server returned an invalid JSON response.");
    }
    return null;
  }
}

async function fetchWithTimeout(url, init, timeoutMs) {
  if (init.signal) {
    return fetch(url, init);
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(url, {
      ...init,
      signal: controller.signal,
    });
  } catch (err) {
    if (err?.name === "AbortError") {
      const timeoutError = new Error(
        "The request timed out. Please check your connection and try again."
      );
      timeoutError.isTransient = true;
      throw timeoutError;
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

export async function apiFetch(path, options = {}) {
  const {
    method = "GET",
    body,
    auth = false,
    headers = {},
    signal,
    timeoutMs = method === "GET"
      ? DEFAULT_GET_TIMEOUT_MS
      : DEFAULT_MUTATION_TIMEOUT_MS,
  } = options;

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

  const baseInit = {
    method,
    headers: requestHeaders,
    body: requestBody,
    credentials: "include",
    ...(method === "GET" ? { cache: "no-store" } : {}),
    ...(signal ? { signal } : {}),
  };

  let res;
  try {
    res = await fetchWithTimeout(url, baseInit, timeoutMs);
  } catch (err) {
    if (method === "GET" && !signal) {
      res = await fetchWithTimeout(url, baseInit, timeoutMs);
    } else {
      throw err;
    }
  }

  if (auth && res.status === 401) {
    const refreshedToken = await getAuthToken(true);
    if (refreshedToken) {
      requestHeaders.Authorization = `Bearer ${refreshedToken}`;
      res = await fetchWithTimeout(
        url,
        {
          ...baseInit,
          headers: requestHeaders,
        },
        timeoutMs
      );
    }
  }

  const data = await parseJsonResponse(res, true);

  if (!res.ok) {
    const err = new Error(
      data?.message || data?.error?.message || "Request failed"
    );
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
