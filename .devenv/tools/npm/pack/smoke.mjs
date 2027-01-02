#!/usr/bin/env node

/** ==============================================================
 * 📦 npm pack smoke
 * ---------------------------------------------------------------
 * Runs `npm pack --dry-run` and asserts that the would-be tarball
 * has `package.json` and every file that its `bin`, `main`,
 * `types` and `exports` name, and no typical secrets (`.env`,
 * `node_modules`). A package that points into `dist/` must be
 * built first.
 *
 * HOW TO RUN:
 *   npm run npm:pack:smoke
 *   node .devenv/tools/npm/pack/smoke.mjs
 *
 * ---------------------------------------------------------------
 * Copyright 2025-2026 © Astitv Singh <https://github.com/astitvsingh>.
 * Author: Astitv Singh <https://github.com/astitvsingh>
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/**
 * npm script `npm:pack:smoke` — dry-run pack + content assertions.
 *
 * @module npm-pack-smoke
 *
 * @example
 * //   npm run npm:pack:smoke
 */

import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  boxBanner,
  boxDone,
  logError,
  logGo,
  logInfo,
  logOk,
  repoRoot,
} from "../../../lib/tool-lib.mjs";

/**
 * Lists the files that `package.json` promises to whoever installs the package.
 *
 * Patterns such as `./dist/*.js` are left out, because they name no single file.
 *
 * @param {Record<string, unknown>} manifest - Parsed `package.json`.
 * @returns {string[]} Unique paths relative to the package root, `package.json` first.
 *
 * @example
 * promisedPackPaths({ bin: { app: "./cli/main.js" } }); // ["package.json", "cli/main.js"]
 */
export function promisedPackPaths(manifest) {
  /**
   * @param {unknown} value - A path, or an object or list that holds paths.
   * @returns {string[]} Every path in it.
   */
  const pathsIn = (value) => {
    if (typeof value === "string") {
      return value.includes("*") ? [] : [value.replace(/^\.\//, "")];
    }
    return value && typeof value === "object" ? Object.values(value).flatMap(pathsIn) : [];
  };
  const { bin, main, types, exports } = manifest;
  return [...new Set(["package.json", ...pathsIn([bin, main, types, exports])])];
}

/**
 * Runs `npm pack --dry-run --json --ignore-scripts` and returns file paths.
 *
 * `--ignore-scripts` avoids `prepare` flooding stdout so JSON stays parseable.
 *
 * @returns {string[]} Paths as listed under each pack entry's `files`.
 *
 * @example
 * const paths = listPackDryRunPaths();
 */
export function listPackDryRunPaths() {
  // shell:true so Windows resolves npm.cmd; --ignore-scripts keeps prepare quiet.
  const result = spawnSync("npm", ["pack", "--dry-run", "--json", "--ignore-scripts"], {
    cwd: repoRoot,
    encoding: "utf8",
    shell: true,
    stdio: ["ignore", "pipe", "pipe"],
  });
  if ((result.status ?? 1) !== 0) {
    throw new Error(result.stderr?.trim() || "npm pack --dry-run failed");
  }
  const raw = String(result.stdout || "").trim();
  // npm may print warnings on stdout before JSON; locate the root object/array.
  const objStart = raw.indexOf("{");
  const arrStart = raw.indexOf("[");
  const candidates = [objStart, arrStart].filter((index) => index >= 0);
  if (candidates.length === 0) {
    throw new Error("npm pack --json produced no JSON");
  }
  const parsed = JSON.parse(raw.slice(Math.min(...candidates)));
  /** @type {string[]} */
  const paths = [];
  /** @type {unknown[]} */
  const entries = Array.isArray(parsed) ? parsed : Object.values(parsed);
  for (const entry of entries) {
    if (!entry || typeof entry !== "object") {
      continue;
    }
    const files = /** @type {{ files?: unknown }} */ (entry).files;
    if (!Array.isArray(files)) {
      continue;
    }
    for (const file of files) {
      if (typeof file === "string") {
        paths.push(file);
      } else if (file && typeof file === "object" && "path" in file) {
        paths.push(String(/** @type {{ path: string }} */ (file).path));
      }
    }
  }
  return paths;
}

/**
 * Asserts that the pack dry-run has every promised file and no secrets.
 *
 * @param {string[]} paths - Paths from `listPackDryRunPaths`.
 * @param {string[]} promised - Paths from `promisedPackPaths`.
 * @returns {{ ok: boolean }} Outcome.
 *
 * @example
 * assertPackSmokePaths(["package.json", "cli/main.js"], ["package.json", "cli/main.js"]);
 */
export function assertPackSmokePaths(paths, promised) {
  const missing = promised.filter((file) => !paths.includes(file));
  const hasSecret = paths.some(
    (p) =>
      p === ".env" ||
      p.startsWith(".env.") ||
      p.includes("/.env") ||
      p.includes("node_modules/") ||
      p.startsWith("node_modules/"),
  );
  if (missing.length > 0) {
    logError(`npm pack dry-run did not list ${missing.join(", ")}.`);
    logInfo("Build it first, and check that files[] in package.json includes it.");
    return { ok: false };
  }
  if (hasSecret) {
    logError("npm pack dry-run unexpectedly includes .env or node_modules.");
    return { ok: false };
  }
  logOk(`Pack smoke OK (${paths.length} path(s) listed).`);
  return { ok: true };
}

/**
 * Full pack smoke: dry-run → assert.
 *
 * @returns {{ ok: boolean }} Outcome.
 *
 * @example
 * if (!packSmoke().ok) process.exit(1);
 */
export function packSmoke() {
  logGo("npm pack --dry-run");
  let paths;
  try {
    paths = listPackDryRunPaths();
  } catch (error) {
    logError(error instanceof Error ? error.message : String(error));
    return { ok: false };
  }
  if (paths.length === 0) {
    logError("npm pack --dry-run returned no file paths.");
    return { ok: false };
  }
  const manifest = JSON.parse(readFileSync(path.join(repoRoot, "package.json"), "utf8"));
  return assertPackSmokePaths(paths, promisedPackPaths(manifest));
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  boxBanner("📦 npm pack smoke");
  if (!packSmoke().ok) {
    process.exit(1);
  }
  boxDone("npm pack smoke");
}
