/** ==============================================================
 * 📈 Analytics script
 * ---------------------------------------------------------------
 * Loads a cookieless tracker from NEXT_PUBLIC_ANALYTICS_ORIGIN
 * (default http://localhost:4003) when the build sets
 * NEXT_PUBLIC_ANALYTICS=1. The value is inlined at build
 * time, so a static export either has the tag or does not.
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * Author: Astitv Singh <https://github.com/astitvsingh>
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

const enabled = process.env.NEXT_PUBLIC_ANALYTICS === "1";
const origin = process.env.NEXT_PUBLIC_ANALYTICS_ORIGIN ?? "http://localhost:4003";

export function AnalyticsScript() {
  if (!enabled) return null;
  return <script src={`${origin}/analytics/script.js`} defer />;
}
