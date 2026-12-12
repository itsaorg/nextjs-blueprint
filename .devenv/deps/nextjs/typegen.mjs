#!/usr/bin/env node

/** ==============================================================
 * 🧬 Next.js typegen
 * ---------------------------------------------------------------
 * Generates the route, page and layout types into .next/types
 * without a full build (`next typegen`), so the editor and
 * `tsc:typecheck` see typed routes on a fresh clone.
 *
 * HOW TO RUN:
 *   npm run nextjs:typegen
 *   npm run nextjs:typegen -- --help
 *   node .devenv/deps/nextjs/typegen.mjs
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * Author: Astitv Singh <https://github.com/astitvsingh>
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/**
 * npm script `nextjs:typegen` — `next typegen`.
 *
 * @module nextjs-typegen
 */

import { forwardedArgs, runTool } from "../../lib/tool-lib.mjs";

process.exitCode = runTool({
  label: "nextjs:typegen",
  bin: "next",
  args: ["typegen"].concat(forwardedArgs()),
});
