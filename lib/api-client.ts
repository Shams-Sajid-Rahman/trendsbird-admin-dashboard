import { emitSessionExpired, getAccessToken, setAccessToken } from "./token-store";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export class ApiError extends Error {
  status: number;
  errors?: Record<string, unknown>;

  constructor(message: string, status: number, errors?: Record<string, unknown>) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

export function fieldError(err: unknown, field: string): string | undefined {
  if (!(err instanceof ApiError) || !err.errors) {
    return undefined;
  }
  const messages = err.errors[field];
  return Array.isArray(messages) && typeof messages[0] === "string" ? messages[0] : undefined;
}

interface ApiSuccess<T> {
  success: true;
  data: T;
  meta?: Record<string, unknown>;
}

interface ApiFailure {
  success: false;
  message: string;
  errors?: Record<string, unknown>;
}

type ApiEnvelope<T> = ApiSuccess<T> | ApiFailure;

export interface ApiResult<T> {
  data: T;
  meta?: Record<string, unknown>;
}

const AUTH_BOOTSTRAP_PATHS = ["/auth/login", "/auth/refresh", "/auth/logout"];

function isAuthBootstrapPath(path: string): boolean {
  return AUTH_BOOTSTRAP_PATHS.some((prefix) => path.startsWith(prefix));
}

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const res = await fetch(`${API_URL}/auth/refresh`, {
          method: "POST",
          credentials: "include",
        });
        if (!res.ok) {
          return null;
        }
        const body = (await res.json()) as ApiEnvelope<{ accessToken: string }>;
        if (!body.success) {
          return null;
        }
        setAccessToken(body.data.accessToken);
        return body.data.accessToken;
      } catch {
        return null;
      } finally {
        refreshPromise = null;
      }
    })();
  }
  return refreshPromise;
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  isRetry = false
): Promise<ApiResult<T>> {
  const token = getAccessToken();
  const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;

  const headers: HeadersInit = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: "include",
    headers,
  });

  if (res.status === 401 && !isRetry && !isAuthBootstrapPath(path)) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      return apiFetch<T>(path, options, true);
    }
    setAccessToken(null);
    emitSessionExpired();
    throw new ApiError("Your session has expired. Please log in again.", 401);
  }

  let body: ApiEnvelope<T> | null = null;
  try {
    body = (await res.json()) as ApiEnvelope<T>;
  } catch {
    body = null;
  }

  if (!res.ok || !body || !body.success) {
    const message = body && !body.success ? body.message : `Request failed with status ${res.status}`;
    const errors = body && !body.success ? body.errors : undefined;
    throw new ApiError(message, res.status, errors);
  }

  return { data: body.data, meta: body.meta };
}

export function apiGet<T>(path: string): Promise<ApiResult<T>> {
  return apiFetch<T>(path, { method: "GET" });
}

export function apiPost<T>(path: string, body?: unknown): Promise<ApiResult<T>> {
  return apiFetch<T>(path, {
    method: "POST",
    body: body instanceof FormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
  });
}

export function apiPatch<T>(path: string, body?: unknown): Promise<ApiResult<T>> {
  return apiFetch<T>(path, {
    method: "PATCH",
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
}

export function apiDelete<T>(path: string): Promise<ApiResult<T>> {
  return apiFetch<T>(path, { method: "DELETE" });
}

export function uploadWithProgress<T>(
  path: string,
  formData: FormData,
  onProgress?: (percent: number) => void
): Promise<ApiResult<T>> {
  const send = (isRetry: boolean): Promise<ApiResult<T>> =>
    new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("POST", `${API_URL}${path}`);
      xhr.withCredentials = true;
      const token = getAccessToken();
      if (token) {
        xhr.setRequestHeader("Authorization", `Bearer ${token}`);
      }

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable && onProgress) {
          onProgress(Math.round((event.loaded / event.total) * 100));
        }
      };

      xhr.onload = async () => {
        if (xhr.status === 401 && !isRetry) {
          const newToken = await refreshAccessToken();
          if (newToken) {
            send(true).then(resolve, reject);
            return;
          }
          setAccessToken(null);
          emitSessionExpired();
          reject(new ApiError("Your session has expired. Please log in again.", 401));
          return;
        }

        let body: ApiEnvelope<T> | null = null;
        try {
          body = JSON.parse(xhr.responseText) as ApiEnvelope<T>;
        } catch {
          body = null;
        }

        if (xhr.status < 200 || xhr.status >= 300 || !body || !body.success) {
          const message = body && !body.success ? body.message : `Upload failed with status ${xhr.status}`;
          const errors = body && !body.success ? body.errors : undefined;
          reject(new ApiError(message, xhr.status, errors));
          return;
        }

        resolve({ data: body.data, meta: body.meta });
      };

      xhr.onerror = () => reject(new ApiError("Network error during upload", 0));
      xhr.send(formData);
    });

  return send(false);
}
