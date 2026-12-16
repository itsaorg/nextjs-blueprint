/** ==============================================================
 * 🎚️ Next.js mode helpers
 * ---------------------------------------------------------------
 * Reads the app's mode, `static` (a static export in out/) or
 * `server` (a standalone Next.js server), from
 * configs/nextjs-mode.json. NEXTJS_MODE overrides it, so CI can
 * build both modes from one checkout.
 *
 * HOW TO RUN:
 *   import { nextjsMode } from "../../tools/nextjs/mode/lib.mjs";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/**
 * Next.js mode helpers.
 *
 * @module nextjs-mode-lib
 */

import fs from "node:fs";
import path from "node:path";
import { repoRoot } from "../../../lib/tool-lib.mjs";

/** The modes an app can build in. */
export const NEXTJS_MODES = ["static", "server"];

/**
 * Picks the mode from the config text and an override.
 *
 * @param {string | undefined} configText - configs/nextjs-mode.json, or undefined when missing.
 * @param {string | undefined} override - NEXTJS_MODE, or undefined.
 * @returns {"static" | "server"} The mode.
 * @throws {Error} When the mode is not static or server.
 */
export function parseNextjsMode(configText, override) {
  let mode = "static";
  if (override !== undefined && override !== "") {
    mode = override;
  } else if (configText !== undefined) {
    mode = String(JSON.parse(configText).mode ?? "static");
  }
  if (!NEXTJS_MODES.includes(mode)) {
    throw new Error(`Next.js mode must be static or server (got "${mode}").`);
  }
  return /** @type {"static" | "server"} */ (mode);
}

/**
 * Reads this app's mode.
 *
 * @returns {"static" | "server"} The mode.
 */
export function nextjsMode() {
  const file = path.join(repoRoot, "configs", "nextjs-mode.json");
  const text = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : undefined;
  return parseNextjsMode(text, process.env.NEXTJS_MODE);
}
