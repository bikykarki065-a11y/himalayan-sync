// Client-side admin credential bypass.
// NOTE: ships password in JS bundle by explicit request — Supabase RLS writes
// will not succeed under this session, but the admin UI will render with
// local-only fallback data so the user can still navigate the panel offline.

export const ADMIN_SESSION_KEY = "hs_admin_local_session";

const ADMINS = [
  { email: "himalayansynctreks@gmail.com", password: "admin$#@1234" },
  { email: "info@himalayansynctreks.com", password: "admin$#@1234" },
  { email: "info@himalayansynctreks.co", password: "admin$#@1234" },
  { email: "bikykarki065@gmail.com", password: "admin$#@1234" },
];

export interface LocalAdminSession {
  email: string;
  role: "admin";
  loggedInAt: number;
  source: "local-bypass";
}

export const tryLocalAdminLogin = (email: string, password: string): LocalAdminSession | null => {
  const match = ADMINS.find(
    (a) => a.email.toLowerCase() === email.trim().toLowerCase() && a.password === password,
  );
  if (!match) return null;
  const session: LocalAdminSession = {
    email: match.email,
    role: "admin",
    loggedInAt: Date.now(),
    source: "local-bypass",
  };
  try {
    localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(session));
  } catch {
    /* ignore quota */
  }
  return session;
};

export const getLocalAdminSession = (): LocalAdminSession | null => {
  try {
    const raw = localStorage.getItem(ADMIN_SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as LocalAdminSession;
  } catch {
    return null;
  }
};

export const clearLocalAdminSession = () => {
  try {
    localStorage.removeItem(ADMIN_SESSION_KEY);
  } catch {
    /* ignore */
  }
};

export const hasLocalAdminAccess = (): boolean => getLocalAdminSession() !== null;

