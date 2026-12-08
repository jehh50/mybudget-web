import { Capacitor } from '@capacitor/core';

const TOKEN_KEY = 'mis-cuentas.token';

// En la web el API vive en el mismo dominio (/api). La app nativa necesita la dirección completa.
const API_BASE = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '');

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

let onSessionExpired: () => void = () => {};
export function setSessionExpiredHandler(handler: () => void) {
  onSessionExpired = handler;
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

interface Options {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  query?: Record<string, string | undefined>;
}

export async function api<T>(path: string, options: Options = {}): Promise<T> {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(options.query ?? {})) {
    if (value) params.set(key, value);
  }
  if (Capacitor.isNativePlatform() && !API_BASE) {
    throw new ApiError('La app no tiene configurada la dirección del servidor (VITE_API_URL).', 0);
  }
  const url = `${API_BASE}/api${path}${params.size ? `?${params}` : ''}`;
  const token = tokenStore.get();

  let response: Response;
  try {
    response = await fetch(url, {
      method: options.method ?? 'GET',
      headers: {
        ...(options.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new ApiError('No hay conexión con el servidor. Revisa tu internet e intenta de nuevo.', 0);
  }

  if (response.status === 204) return undefined as T;

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const raw = data?.message;
    const message = Array.isArray(raw) ? raw.join('. ') : raw;
    if (response.status === 401 && token) onSessionExpired();
    if (response.status === 429) {
      throw new ApiError('Demasiados intentos. Espera un minuto y prueba otra vez.', 429);
    }
    throw new ApiError(message || 'Ocurrió un error inesperado. Intenta de nuevo.', response.status);
  }
  return data as T;
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Ocurrió un error inesperado. Intenta de nuevo.';
}
