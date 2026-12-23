const serverFallbackUrl = (
  process.env.API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5000"
).replace(/\/+$/, "");

// Browser requests go through Next.js same-origin /api/:path* rewrite to preserve first-party session cookies
export const API_URL =
  typeof window !== "undefined" &&
  process.env.NEXT_PUBLIC_USE_DIRECT_API !== "true"
    ? ""
    : serverFallbackUrl;

let cachedToken = null;

export function clearAuthToken() {
  cachedToken = null;
}

export function sanitizeNextPath(rawNext) {
  if (typeof rawNext !== "string") {
    return null;
  }

  const trimmed = rawNext.trim();
  if (
    !trimmed ||
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.includes("\\") ||
    /[\u0000-\u001F\u007F]/.test(trimmed)
  ) {
    return null;
  }

  try {
    const base = "https://dinedeck.local";
    const parsed = new URL(trimmed, base);
    if (parsed.origin !== base) {
      return null;
    }

    const pathname = parsed.pathname || "/";
    if (
      pathname === "/login" ||
      pathname.startsWith("/login/") ||
      pathname === "/register" ||
      pathname.startsWith("/register/")
    ) {
      return null;
    }

    return `${pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return null;
  }
}

export async function getAuthToken(forceRefresh = false, options = {}) {
  const { throwOnServerError = false } = options;

  if (!forceRefresh && cachedToken) {
    return cachedToken;
  }

  let res;
  try {
    res = await fetch(`${API_URL}/api/auth/token`, {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });
  } catch (networkErr) {
    clearAuthToken();
    if (throwOnServerError) {
      const err = new Error(
        "Unable to reach the authentication service. Please check your connection and retry."
      );
      err.isTransient = true;
      err.cause = networkErr;
      throw err;
    }
    return null;
  }

  if (res.status === 401 || res.status === 403) {
    clearAuthToken();
    return null;
  }

  if (!res.ok) {
    clearAuthToken();
    if (throwOnServerError) {
      const err = new Error(
        "Authentication service is temporarily unavailable. Please retry in a moment."
      );
      err.status = res.status;
      err.isTransient = res.status >= 500;
      throw err;
    }
    return null;
  }

  const data = await res.json().catch(() => null);
  const token = typeof data?.token === "string" ? data.token : null;

  if (!token) {
    clearAuthToken();
    return null;
  }

  cachedToken = token;
  return cachedToken;
}

export async function signInWithEmail({ email, password }) {
  const res = await fetch(`${API_URL}/api/auth/sign-in/email`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ email, password }),
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(data?.message || data?.error?.message || "Sign in failed");
  }

  clearAuthToken();
  return data;
}

export async function signUpWithEmail({
  name,
  email,
  password,
  phone = "",
  image = "",
}) {
  const payload = { name, email, password };
  if (typeof phone === "string" && phone.trim()) {
    payload.phone = phone.trim();
  }
  if (typeof image === "string" && image.trim()) {
    payload.image = image.trim();
  }

  const res = await fetch(`${API_URL}/api/auth/sign-up/email`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(payload),
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(data?.message || data?.error?.message || "Sign up failed");
  }

  clearAuthToken();
  return data;
}

export async function signInWithGoogle(callbackPath = "/") {
  const safePath = sanitizeNextPath(callbackPath) || "/";

  const res = await fetch(`${API_URL}/api/auth/sign-in/social`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({
      provider: "google",
      callbackURL: `${window.location.origin}${safePath}`,
    }),
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(
      data?.message || data?.error?.message || "Google sign in failed"
    );
  }

  clearAuthToken();

  if (data?.url) {
    window.location.href = data.url;
    return data;
  }

  throw new Error("Google sign in redirect URL was not returned");
}

export async function signOutUser() {
  const res = await fetch(`${API_URL}/api/auth/sign-out`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({}),
  });

  if (!res.ok && res.status !== 401) {
    const data = await res.json().catch(() => null);
    throw new Error(
      data?.message ||
        data?.error?.message ||
        "Could not complete sign out. Please try again."
    );
  }

  clearAuthToken();
}
