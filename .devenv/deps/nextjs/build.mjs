#!/usr/bin/env node

/** ==============================================================
 * 🖼️ Next.js build
 * ---------------------------------------------------------------
 * Builds the app with `next build` in its mode (see
 * configs/nextjs-mode.json). `static` writes a plain `out/` tree
 * for the assets image; `server` writes .next/standalone/ and copies
 * public/ and .next/static/ into it, ready for the server image.
 * Part of the `check` gate.
 *
 * HOW TO RUN:
 *   npm run nextjs:build
 *   NEXT_PUBLIC_ANALYTICS=1 npm run nextjs:build
 *   NEXTJS_MODE=server npm run nextjs:build
 *   node .devenv/deps/nextjs/build.mjs
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * Author: Astitv Singh <https://github.com/astitvsingh>
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/**
 * npm script `nextjs:build` — the static export or the standalone server.
 *
 * @module nextjs-build
 */

import fs from "node:fs";
import path from "node:path";
import { forwardedArgs, logError, logOk, repoRoot, runTool } from "../../lib/tool-lib.mjs";
import { nextjsMode } from "../../tools/nextjs/mode/lib.mjs";

const mode = nextjsMode();
const code = runTool({
  label: `nextjs:build (${mode})`,
  bin: "next",
  args: ["build"].concat(forwardedArgs()),
});
if (code !== 0) {
  process.exitCode = code;
} else if (mode === "static") {
  if (fs.existsSync(path.join(repoRoot, "out", "index.html"))) {
    logOk("static export written to out/");
  } else {
    logError('nextjs:build finished but out/index.html is missing; is output: "export" set?');
    process.exitCode = 1;
  }
} else {
  const standalone = path.join(repoRoot, ".next", "standalone");
  if (fs.existsSync(path.join(standalone, "server.js"))) {
    // The standalone server serves public/ and .next/static/ only from its own folder.
    fs.cpSync(path.join(repoRoot, ".next", "static"), path.join(standalone, ".next", "static"), {
      recursive: true,
    });
    if (fs.existsSync(path.join(repoRoot, "public"))) {
      fs.cpSync(path.join(repoRoot, "public"), path.join(standalone, "public"), {
        recursive: true,
      });
    }
    logOk("standalone server written to .next/standalone/");
  } else {
    logError(
      'nextjs:build finished but .next/standalone/server.js is missing; is output: "standalone" set?',
    );
    process.exitCode = 1;
  }
}
