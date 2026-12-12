#!/usr/bin/env node

/** ==============================================================
 * 🧪 Next.js dev
 * ---------------------------------------------------------------
 * Starts the Next.js dev server with hot reload on
 * http://localhost:3000. Extra flags (for example `--port 3001`)
 * go after `--`.
 *
 * HOW TO RUN:
 *   npm run nextjs:dev
 *   npm run nextjs:dev -- --port 3001
 *   node .devenv/deps/nextjs/dev.mjs
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * Author: Astitv Singh <https://github.com/astitvsingh>
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/**
 * npm script `nextjs:dev` — local dev server.
 *
 * @module nextjs-dev
 */

import { forwardedArgs, runTool } from "../../lib/tool-lib.mjs";

process.exitCode = runTool({
  label: "nextjs:dev",
  bin: "next",
  args: ["dev"].concat(forwardedArgs()),
});
