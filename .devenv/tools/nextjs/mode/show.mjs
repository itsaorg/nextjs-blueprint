#!/usr/bin/env node

/** ==============================================================
 * 🎚️ nextjs:mode
 * ---------------------------------------------------------------
 * Prints the app's mode, static or server, from
 * configs/nextjs-mode.json (NEXTJS_MODE overrides it).
 *
 * HOW TO RUN:
 *   npm run nextjs:mode
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { logError } from "../../../lib/tool-lib.mjs";
import { nextjsMode } from "./lib.mjs";

try {
  console.log(nextjsMode());
} catch (error) {
  logError(/** @type {Error} */ (error).message);
  process.exitCode = 1;
}
