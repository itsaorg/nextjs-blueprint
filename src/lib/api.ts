/** ==============================================================
 * 🔌 API client
 * ---------------------------------------------------------------
 * fetch for the static apps. Every call sends credentials, so the
 * HttpOnly; Secure; SameSite=Lax session cookie that your auth
 * service sets on the parent domain travels with it. The app never reads,
 * stores, or forwards a token itself (no localStorage).
 *
 * HOW TO RUN:
 *   import { apiFetch } from "@/lib/api";
 *   const me = await apiFetch<{ wallet: string }>("/v1/me");
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * Author: Astitv Singh <https://github.com/astitvsingh>
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { ApiError } from "./api-error";

/** Base URL of the API service, inlined at build time. */
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4001";

/** Base URL of the auth service, inlined at build time. */
export const AUTH_URL = process.env.NEXT_PUBLIC_AUTH_URL ?? "http://localhost:4000";

/**
 * Calls an API or auth service with the session cookie and parses the JSON answer.
 * Amounts in the answer stay decimal strings; read them with parseBaseUnits.
 *
 * @param path - Path on the service, e.g. "/v1/me".
 * @param init - Extra fetch options. credentials is always "include".
 * @param base - Service base URL; defaults to API_URL.
 * @returns The parsed JSON body.
 * @throws {ApiError} On a non-2xx status.
 */
export async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
  base = API_URL,
): Promise<T> {
  const url = new URL(path, base).toString();
  const headers = new Headers(init.headers);
  if (!headers.has("Accept")) headers.set("Accept", "application/json");
  const response = await fetch(url, { ...init, headers, credentials: "include" });
  if (!response.ok) throw new ApiError(response.status, url);
  return (await response.json()) as T;
}
