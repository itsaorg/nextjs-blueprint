#!/usr/bin/env node

/** ==============================================================
 * 🩺 Next.js info
 * ---------------------------------------------------------------
 * Prints the system, Node, npm and Next.js versions that a
 * Next.js bug report asks for (`next info`). Read-only.
 *
 * HOW TO RUN:
 *   npm run nextjs:info
 *   npm run nextjs:info -- --verbose
 *   node .devenv/deps/nextjs/info.mjs
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * Author: Astitv Singh <https://github.com/astitvsingh>
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/**
 * npm script `nextjs:info` — `next info`.
 *
 * @module nextjs-info
 */

import { forwardedArgs, runTool } from "../../lib/tool-lib.mjs";

process.exitCode = runTool({
  label: "nextjs:info",
  bin: "next",
  args: ["info"].concat(forwardedArgs()),
});
