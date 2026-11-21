import { ErrorCode, type ApiErrorBody } from "@codefrnd/shared";
import { API_URL } from "@/lib/env";
import { createClient } from "@/lib/supabase/client";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: ErrorCode,
    message: string,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function send(path: string, init: RequestInit, token: string | null): Promise<Response> {
  const headers = new Headers(init.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (init.body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  return fetch(`${API_URL}/api${path}`, { ...init, headers });
}

/** Authorized request to the Express API (`path` is relative to /api). Throws `ApiError` unless 2xx. */
export async function apiRequest(path: string, init: RequestInit = {}): Promise<Response> {
  const supabase = createClient();
  const { data } = await supabase.auth.getSession();
  let res = await send(path, init, data.session?.access_token ?? null);

  // The token can expire between the local check and the server; refresh once and retry.
  if (res.status === 401) {
    const body = (await res
      .clone()
      .json()
      .catch(() => null)) as ApiErrorBody | null;
    if (body?.error.code === ErrorCode.TokenExpired) {
      const { data: refreshed } = await supabase.auth.refreshSession();
      if (refreshed.session) res = await send(path, init, refreshed.session.access_token);
    }
  }

  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as ApiErrorBody | null;
    throw new ApiError(
      res.status,
      body?.error.code ?? ErrorCode.Internal,
      body?.error.message ?? `Request failed (${res.status})`,
      body?.error.details,
    );
  }
  return res;
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const text = await (await apiRequest(path, init)).text();
  return (text ? JSON.parse(text) : undefined) as T;
}
