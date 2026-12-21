export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

let cachedToken = null;

export function clearAuthToken() {
  cachedToken = null;
}

export async function getAuthToken(forceRefresh = false) {
  if (!forceRefresh && cachedToken) {
    return cachedToken;
  }

  try {
    const res = await fetch(`${API_URL}/api/auth/token`, {
      method: "GET",
      credentials: "include",
    });

    if (!res.ok) {
      clearAuthToken();
      return null;
    }

    const data = await res.json().catch(() => null);
    const token = data?.token || null;

    if (!token) {
      clearAuthToken();
      return null;
    }

    cachedToken = token;
    return cachedToken;
  } catch {
    clearAuthToken();
    return null;
  }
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

export async function signUpWithEmail({ name, email, password }) {
  const res = await fetch(`${API_URL}/api/auth/sign-up/email`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ name, email, password }),
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(data?.message || data?.error?.message || "Sign up failed");
  }

  clearAuthToken();
  return data;
}

export async function signInWithGoogle(callbackPath = "/") {
  const normalizedPath = callbackPath.startsWith("/")
    ? callbackPath
    : `/${callbackPath}`;

  const res = await fetch(`${API_URL}/api/auth/sign-in/social`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({
      provider: "google",
      callbackURL: `${window.location.origin}${normalizedPath}`,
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
  try {
    await fetch(`${API_URL}/api/auth/sign-out`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({}),
    });
  } finally {
    clearAuthToken();
  }
}
