import { useEffect, useState } from "react";

export const ADMIN_EMAIL = "admin@khminfra.com";
export const ADMIN_PASSWORD = "admin123";
const AUTH_KEY = "khm_admin_auth_v1";

export function setAuthSession(email: string, remember: boolean) {
  const payload = JSON.stringify({ email, at: Date.now() });
  (remember ? localStorage : sessionStorage).setItem(AUTH_KEY, payload);
}

export function login(email: string, password: string, remember: boolean): boolean {
  if (email.trim().toLowerCase() !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) return false;
  setAuthSession(email, remember);
  return true;
}

export function logout() {
  localStorage.removeItem(AUTH_KEY);
  sessionStorage.removeItem(AUTH_KEY);
}

export function isAuthed(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean(localStorage.getItem(AUTH_KEY) || sessionStorage.getItem(AUTH_KEY));
}

export function useAuthed() {
  const [authed, setAuthed] = useState(false);
  useEffect(() => {
    setAuthed(isAuthed());
  }, []);
  return [authed, setAuthed] as const;
}
