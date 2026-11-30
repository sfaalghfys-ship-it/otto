const configuredApiBase = process.env.NEXT_PUBLIC_OTTO_API_URL || 'https://christopher-parent-consult-location.trycloudflare.com/api';
export const OTTO_API_BASE = configuredApiBase.replace(/\/$/, '');
import type { Client } from './data';
type ApiClientData = Record<string, unknown> & {
  id?: string | number;
  industry?: string;
  status?: string;
  name?: string;
  initials?: string;
  color?: string;
  services?: unknown;
  projects?: number | string;
  projects_count?: number | string;
  due?: string;
  budget?: string | number;
  monthly_budget?: string | number | null;
  contactName?: string;
  contact_name?: string;
  aiAnalysis?: unknown;
  ai_profile?: unknown;
};

export function getOttoToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem('otto-api-token');
}

export function setOttoToken(token: string | null): void {
  if (typeof window === 'undefined') return;
  if (token) window.localStorage.setItem('otto-api-token', token);
  else window.localStorage.removeItem('otto-api-token');
}

export async function ottoApi<T = unknown>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getOttoToken();
  const headers = new Headers(init.headers || {});

  if (!(init.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (token) headers.set('Authorization', `Bearer ${token}`);
  headers.set('Accept', 'application/json');

  const response = await fetch(`${OTTO_API_BASE}${path.startsWith('/') ? path : `/${path}`}`, {
    ...init,
    headers,
    cache: 'no-store',
  });

  const contentType = response.headers.get('content-type') || '';
  const data: unknown = contentType.includes('application/json')
    ? await response.json()
    : await response.text();

  if (response.status === 401 && typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('otto:auth-expired'));
  }

  if (!response.ok) {
    let message: unknown = data;

    if (typeof data === 'object' && data !== null) {
      const record = data as Record<string, unknown>;
      const errors = record.errors;

      const errorMessages = errors && typeof errors === 'object'
        ? Object.values(errors as Record<string, unknown>).flatMap(value =>
            Array.isArray(value)
              ? value.filter((item): item is string => typeof item === 'string')
              : typeof value === 'string' ? [value] : []
          )
        : [];

      message = typeof record.message === 'string'
        ? record.message
        : typeof record.error === 'string'
          ? record.error
          : errorMessages.join(' ');
    }

    throw new Error(
      typeof message === 'string' && message
        ? message
        : `OTTO API request failed (${response.status})`
    );
  }

  return data as T;
}


export function fromApiClient(raw: ApiClientData): Client & {
  budget: string | number;
  contactName: string;
  aiAnalysis?: unknown;
} {
  const name = String(raw.name || '');
  const statusValue = String(raw.status || '');

  const status: Client['status'] =
    statusValue.toLowerCase() === 'active'
      ? 'Active'
      : statusValue.toLowerCase() === 'paused'
        ? 'Paused'
        : 'Onboarding';

  const initials = typeof raw.initials === 'string' && raw.initials
    ? raw.initials
    : name.split(/\s+/).slice(0, 2).map(part => part[0] || '').join('').toUpperCase();

  return {
    id: String(raw.id ?? ''),
    name,
    industry: String(raw.industry || 'Other'),
    initials,
    color: typeof raw.color === 'string' ? raw.color : 'lavender',
    status,
    services: Array.isArray(raw.services)
      ? raw.services.filter((service): service is string => typeof service === 'string')
      : [],
    projects: Number(raw.projects ?? raw.projects_count ?? 0),
    due: typeof raw.due === 'string' ? raw.due : '—',
    budget: raw.budget ?? (raw.monthly_budget != null ? String(raw.monthly_budget) : ''),
    contactName: typeof raw.contactName === 'string'
      ? raw.contactName
      : typeof raw.contact_name === 'string' ? raw.contact_name : '',
    aiAnalysis: raw.aiAnalysis ?? raw.ai_profile ?? undefined,
  };
}
