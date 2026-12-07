#!/usr/bin/env node

/** ==============================================================
 * 🖼️ Next build
 * ---------------------------------------------------------------
 * Builds the static export with `next build`. next.config.ts sets
 * `output: "export"`, so the result is a plain `out/` tree with
 * no server code, ready for the assets image and the read-only
 * NGINX volume on com-udawg-edge-vps-1. Part of the `check` gate.
 *
 * HOW TO RUN:
 *   npm run next:build
 *   NEXT_PUBLIC_ANALYTICS=1 npm run next:build
 *   node .devenv/deps/next/build.mjs
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * Author: Astitv Singh <https://github.com/astitvsingh>
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/**
 * npm script `next:build` — static export into out/.
 *
 * @module next-build
 */

import fs from "node:fs";
import path from "node:path";
import { forwardedArgs, logError, logOk, repoRoot, runTool } from "../../lib/tool-lib.mjs";

const code = runTool({ label: "next:build", bin: "next", args: ["build"].concat(forwardedArgs()) });
const index = path.join(repoRoot, "out", "index.html");
if (code === 0 && !fs.existsSync(index)) {
  logError('next:build finished but out/index.html is missing; is output: "export" set?');
  process.exitCode = 1;
} else {
  if (code === 0) {
    logOk("static export written to out/");
  }
  process.exitCode = code;
}
