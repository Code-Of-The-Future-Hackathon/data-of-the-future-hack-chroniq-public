/// <reference types="vite/client" />

export const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

type AuthPayload = {
  email: string;
  password: string;
};

export type AuthSession = {
  userId: number;
  email: string;
  token: string;
  tokenType: string;
  expiresAt: string;
};

type AuthResponse = {
  id: number;
  email: string;
  token: string;
  token_type: string;
  expires_at: string;
};

const jsonHeaders = {
  'Content-Type': 'application/json',
};

async function handleResponse(response: Response) {
  const isJson = response.headers.get('content-type')?.includes('application/json');
  const payload = isJson ? await response.json() : undefined;

  if (!response.ok) {
    const message = payload?.error || payload?.message || response.statusText;
    throw new Error(message || 'Unexpected error');
  }

  return payload;
}

function toSession(payload: AuthResponse): AuthSession {
  return {
    userId: payload.id,
    email: payload.email,
    token: payload.token,
    tokenType: payload.token_type,
    expiresAt: payload.expires_at,
  };
}

export async function register(payload: AuthPayload): Promise<AuthSession> {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: jsonHeaders,
    body: JSON.stringify(payload),
  });

  const data = await handleResponse(response);
  return toSession(data);
}

export async function login(payload: AuthPayload): Promise<AuthSession> {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: jsonHeaders,
    body: JSON.stringify(payload),
  });

  const data = await handleResponse(response);
  return toSession(data);
}

export function persistSession(session: AuthSession | null) {
  if (typeof window === 'undefined') {
    return;
  }
  if (session) {
    const hasRequiredFields = Boolean(session.token && session.email && session.expiresAt);
    if (!hasRequiredFields) {
      console.warn('Attempted to persist an invalid auth session; clearing instead.');
      window.localStorage.removeItem('auth.session');
      return;
    }
    window.localStorage.setItem('auth.session', JSON.stringify(session));
  } else {
    window.localStorage.removeItem('auth.session');
  }
}

export function restoreSession(): AuthSession | null {
  if (typeof window === 'undefined') {
    return null;
  }

  const stored = window.localStorage.getItem('auth.session');
  if (!stored) {
    return null;
  }

  try {
    const parsed = JSON.parse(stored) as AuthSession;
    if (!parsed?.token || !parsed?.email || !parsed?.expiresAt) {
      window.localStorage.removeItem('auth.session');
      return null;
    }

    const expiresAtMs = Date.parse(parsed.expiresAt);
    if (Number.isNaN(expiresAtMs) || expiresAtMs <= Date.now()) {
      window.localStorage.removeItem('auth.session');
      return null;
    }

    return parsed;
  } catch (error) {
    console.warn('Failed to parse stored session', error);
    window.localStorage.removeItem('auth.session');
    return null;
  }
}
