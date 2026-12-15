import { apiFetch, setAccessToken, getAccessToken } from "./client";
import type {
  LoginRequest,
  LoginResponse,
  ActivateRequest,
  ActivateResponse,
  ActivateCheckResponse,
  ChangePasswordRequest,
  ChangePasswordResponse,
  UserMe,
} from "./types";

export async function login(data: LoginRequest): Promise<LoginResponse> {
  const resp = await apiFetch<LoginResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(data),
  });
  setAccessToken(resp.access_token);
  return resp;
}

export async function logout(): Promise<void> {
  await apiFetch("/auth/logout", { method: "POST" });
  setAccessToken(null);
}

export async function getMe(): Promise<UserMe> {
  return apiFetch<UserMe>("/auth/me");
}

export async function checkActivationToken(token: string): Promise<ActivateCheckResponse> {
  return apiFetch<ActivateCheckResponse>(`/auth/activate/check?token=${encodeURIComponent(token)}`);
}

export async function activateAccount(data: ActivateRequest): Promise<ActivateResponse> {
  return apiFetch<ActivateResponse>("/auth/activate", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function changePassword(data: ChangePasswordRequest): Promise<ChangePasswordResponse> {
  return apiFetch<ChangePasswordResponse>("/auth/change-password", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function isAuthenticated(): boolean {
  return !!getAccessToken();
}