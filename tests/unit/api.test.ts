/** ==============================================================
 * 🧪 API client tests
 * ---------------------------------------------------------------
 * Checks that every call sends the session cookie and that a
 * non-2xx answer becomes an ApiError.
 *
 * HOW TO RUN:
 *   npm run vitest:run
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * Author: Astitv Singh <https://github.com/astitvsingh>
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { afterEach, describe, expect, it, vi } from "vitest";
import { apiFetch, AUTH_URL } from "../../src/lib/api";
import { ApiError } from "../../src/lib/api-error";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("apiFetch", () => {
  it("sends credentials and parses JSON", async () => {
    const fetchMock = vi.fn(() => Promise.resolve(Response.json({ balance: "1000000" })));
    vi.stubGlobal("fetch", fetchMock);

    const body = await apiFetch<{ balance: string }>("/v1/me");

    expect(body.balance).toBe("1000000");
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.udawg.com/v1/me");
    expect(init.credentials).toBe("include");
    expect(new Headers(init.headers).get("Accept")).toBe("application/json");
  });

  it("keeps credentials on even when the caller passes omit", async () => {
    const fetchMock = vi.fn(() => Promise.resolve(Response.json({})));
    vi.stubGlobal("fetch", fetchMock);

    await apiFetch("/session", { credentials: "omit" }, AUTH_URL);

    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://auth.udawg.com/session");
    expect(init.credentials).toBe("include");
  });

  it("throws ApiError on a non-2xx answer", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => Promise.resolve(new Response(null, { status: 401 }))),
    );

    await expect(apiFetch("/v1/me")).rejects.toMatchObject({ name: "ApiError", status: 401 });
    await expect(apiFetch("/v1/me")).rejects.toBeInstanceOf(ApiError);
  });
});
