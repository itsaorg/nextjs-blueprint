/** ==============================================================
 * 🐳 Docker assets helpers
 * ---------------------------------------------------------------
 * Shared by docker:assets:build and docker:assets:verify: the local
 * image tag (`<package name>:local`, or `--tag <name>`) and the
 * files a static export must contain.
 *
 * HOW TO RUN:
 *   imported by build.mjs and verify.mjs
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * Author: Astitv Singh <https://github.com/astitvsingh>
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/**
 * Docker assets helpers.
 *
 * @module docker-assets-lib
 */

import { readPackageIdentity } from "../../../lib/tool-lib.mjs";

/** Paths under /out that every static export must hold. */
export const REQUIRED_OUT_PATHS = ["index.html", "404.html", "_next", "analytics/index.html"];

/**
 * Resolves the image tag from `--tag <name>` or the package name.
 *
 * @param {string[]} args - Forwarded CLI arguments.
 * @returns {string} Image reference, e.g. `com-udawg-tpl-nextjs:local`.
 */
export function resolveImageTag(args) {
  const at = args.indexOf("--tag");
  if (at !== -1 && args[at + 1]) {
    return String(args[at + 1]);
  }
  return `${readPackageIdentity().name.replace(/^@/, "").replace("/", "-")}:local`;
}
