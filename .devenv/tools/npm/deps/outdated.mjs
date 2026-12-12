#!/usr/bin/env node

/** ==============================================================
 * 🔎 npm deps outdated
 * ---------------------------------------------------------------
 * Lists the dependencies that are behind: the installed version,
 * the newest inside the package.json range (wanted), and the
 * newest published (latest). Read-only. With `--strict` it exits
 * non-zero when anything is behind, so a template release can
 * refuse stale dependencies.
 *
 * HOW TO RUN:
 *   npm run npm:deps:outdated
 *   npm run npm:deps:outdated -- --strict
 *   node .devenv/tools/npm/deps/outdated.mjs --strict
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * Author: Astitv Singh <https://github.com/astitvsingh>
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/**
 * npm script `npm:deps:outdated` — `npm outdated --json`, as a table.
 *
 * @module npm-deps-outdated
 */

import { execSync } from "node:child_process";
import {
  boxBanner,
  boxDone,
  forwardedArgs,
  logError,
  logInfo,
  logOk,
  repoRoot,
} from "../../../lib/tool-lib.mjs";

const strict = forwardedArgs().includes("--strict");

/**
 * Reads `npm outdated --json`. npm exits 1 when something is behind,
 * so the JSON is taken from stdout either way.
 *
 * @returns {Record<string, { current?: string, wanted: string, latest: string }>}
 */
function readOutdated() {
  let text;
  try {
    text = execSync("npm outdated --json", {
      cwd: repoRoot,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
  } catch (error) {
    text = String(error.stdout ?? "");
  }
  return text.trim() === "" ? {} : JSON.parse(text);
}

boxBanner("🔎 npm:deps:outdated");
let rows;
try {
  rows = Object.entries(readOutdated());
} catch {
  logError("npm outdated did not return JSON");
  process.exit(1);
}

if (rows.length === 0) {
  logOk("every dependency is on its latest version");
  boxDone("npm:deps:outdated");
  process.exit(0);
}

for (const [name, info] of rows.sort(([a], [b]) => a.localeCompare(b))) {
  const major = info.wanted === info.latest ? "" : "  (major: npm:deps:add -- " + name + "@latest)";
  logInfo(
    `${name}: ${info.current ?? "missing"} → wanted ${info.wanted}, latest ${info.latest}${major}`,
  );
}
logInfo(`${rows.length} behind. npm run npm:deps:update moves them inside their majors.`);
if (strict) {
  logError("--strict: dependencies are behind");
  process.exit(1);
}
boxDone("npm:deps:outdated");
