/** ==============================================================
 * ⚠️ ApiError
 * ---------------------------------------------------------------
 * Thrown by apiFetch when api.udawg.com or auth.udawg.com answers
 * with a non-2xx status. A 401 means the .udawg.com session cookie
 * is missing or expired, so the page sends the user to sign in.
 *
 * HOW TO RUN:
 *   if (error instanceof ApiError && error.status === 401) { ... }
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * Author: Astitv Singh <https://github.com/astitvsingh>
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/** A non-2xx answer from an UpDawg service. */
export class ApiError extends Error {
  /**
   * @param status - HTTP status code.
   * @param url - The URL that was requested.
   */
  constructor(
    readonly status: number,
    readonly url: string,
  ) {
    super(`${String(status)} from ${url}`);
    this.name = "ApiError";
  }
}
