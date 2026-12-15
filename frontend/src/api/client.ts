import type { LoginResponse } from "./types";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000/api/v1";
const TOKEN_STORAGE_KEY = "placeiq_access_token";

let refreshPromise: Promise<string> | null = null;

export function setAccessToken(token: string | null) {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

export function getAccessToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export async function refreshAccessToken(): Promise<string> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    const resp = await fetch(`${API_BASE}/auth/refresh`, {
      method: "POST",
      credentials: "include",
    });
    if (!resp.ok) {
      setAccessToken(null);
      throw new Error("Token refresh failed");
    }
    const data: LoginResponse = await resp.json();
    setAccessToken(data.access_token);
    return data.access_token;
  })();

  try {
    return await refreshPromise;
  } finally {
    refreshPromise = null;
  }
}

export async function apiFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const buildHeaders = (token: string | null) => {
    const headers = new Headers(options.headers);
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
    if (!headers.has("Content-Type") && !(options.body instanceof FormData)) {
      headers.set("Content-Type", "application/json");
    }
    return headers;
  };

  const doFetch = (token: string | null) =>
    fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers: buildHeaders(token),
      credentials: "include",
    });

  let currentToken = getAccessToken();
  let response = await doFetch(currentToken);

  // If unauthorized, attempt silent refresh via cookie
  if (response.status === 401 && endpoint !== "/auth/login" && endpoint !== "/auth/refresh") {
    try {
      const newToken = await refreshAccessToken();
      response = await doFetch(newToken);
    } catch {
      setAccessToken(null);
      throw new Error("Session expired. Please log in again.");
    }
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const message = errorData.detail || response.statusText;
    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}
