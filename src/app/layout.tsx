/** ==============================================================
 * 🧱 Root layout
 * ---------------------------------------------------------------
 * Shared shell for every page. `www` and `dapp` build with
 * NEXT_PUBLIC_ANALYTICS=1; `admin` leaves it unset, so the tracker
 * never loads there (D19).
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * Author: Astitv Singh <https://github.com/astitvsingh>
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { AnalyticsScript } from "./analytics-script";
import "./globals.css";

export const metadata = { title: "UpDawg" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <AnalyticsScript />
      </body>
    </html>
  );
}
