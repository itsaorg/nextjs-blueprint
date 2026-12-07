/** ==============================================================
 * ⚙️ Next.js config
 * ---------------------------------------------------------------
 * Static export only (D12): `next build` writes out/, which the
 * assets image copies into the read-only NGINX volume. No server,
 * no API routes, no image optimizer.
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * Author: Astitv Singh <https://github.com/astitvsingh>
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import type { NextConfig } from "next";

const config: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
};

export default config;
