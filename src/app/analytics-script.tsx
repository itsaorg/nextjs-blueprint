/** ==============================================================
 * 📈 Analytics script
 * ---------------------------------------------------------------
 * Loads the cookieless tracker from com-udawg-analytics when the
 * build sets NEXT_PUBLIC_ANALYTICS=1. The value is inlined at build
 * time, so a static export either has the tag or does not.
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * Author: Astitv Singh <https://github.com/astitvsingh>
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

const enabled = process.env.NEXT_PUBLIC_ANALYTICS === "1";

export function AnalyticsScript() {
  if (!enabled) return null;
  return <script src="https://udawg.com/analytics/script.js" defer />;
}
