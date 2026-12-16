/** ==============================================================
 * ⚙️ Next.js config
 * ---------------------------------------------------------------
 * Builds in the mode set in configs/nextjs-mode.json (NEXTJS_MODE
 * overrides it):
 *   - static: `output: "export"` writes out/, which the assets
 *     image serves. No server, no route handlers, no image optimizer.
 *   - server: `output: "standalone"` writes .next/standalone/, a
 *     Node server the server image runs.
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * Author: Astitv Singh <https://github.com/astitvsingh>
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import type { NextConfig } from "next";

const file = path.join(process.cwd(), "configs", "nextjs-mode.json");
const raw: unknown = existsSync(file)
  ? (JSON.parse(readFileSync(file, "utf8")) as { mode?: unknown }).mode
  : undefined;
const configured = typeof raw === "string" ? raw : "static";
const mode = process.env["NEXTJS_MODE"] || configured;
if (mode !== "static" && mode !== "server") {
  throw new Error(`Next.js mode must be static or server (got "${mode}").`);
}

const config: NextConfig =
  mode === "server"
    ? { output: "standalone", trailingSlash: true }
    : { output: "export", images: { unoptimized: true }, trailingSlash: true };

export default config;
