export type AuthKind = "none" | "guest" | "member";

export interface PersistedSession {
  id: string | null;
  nickname: string | null;
  authKind: AuthKind;
  loginIdMasked: string | null;
  loginIdFull: string | null;
  xp: number;
  level: number;
  badges: string[];
}

const KEY = "dropwallet.session.v1";

export function loadPersistedSession(): PersistedSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PersistedSession;
  } catch {
    return null;
  }
}

export function savePersistedSession(session: PersistedSession) {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(KEY, JSON.stringify(session));
  } catch {
    // ignore quota / private mode
  }
}

export function clearPersistedSession() {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // ignore
  }
}

export function isAuthenticated(authKind: AuthKind) {
  return authKind === "guest" || authKind === "member";
}
