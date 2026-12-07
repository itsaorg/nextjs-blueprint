#!/usr/bin/env node

/** ==============================================================
 * 🔍 Docker assets verify
 * ---------------------------------------------------------------
 * Checks that the assets image holds a complete static export.
 * The image is `FROM scratch` and cannot run, so this creates a
 * stopped container, copies /out into a temp folder, checks
 * index.html, 404.html, _next/ and analytics/index.html, lists the
 * top level, then removes the container and the temp folder.
 * Fails when a path is missing. `--keep` leaves the copy in place.
 *
 * HOW TO RUN:
 *   npm run docker:assets:verify
 *   npm run docker:assets:verify -- --tag com-udawg-www:local
 *   npm run docker:assets:verify -- --keep
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * Author: Astitv Singh <https://github.com/astitvsingh>
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/**
 * npm script `docker:assets:verify` — inspect /out inside the image.
 *
 * @module docker-assets-verify
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  boxBanner,
  boxDone,
  forwardedArgs,
  logError,
  logInfo,
  logOk,
  run,
} from "../../../lib/tool-lib.mjs";
import { REQUIRED_OUT_PATHS, resolveImageTag } from "./lib.mjs";

const args = forwardedArgs();
const tag = resolveImageTag(args);
const keep = args.includes("--keep");
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "udawg-assets-"));
let container = "";

boxBanner(`🔍 docker:assets:verify — ${tag}`);
try {
  // A scratch image has no CMD; the placeholder command is never run.
  container = run(`docker create ${JSON.stringify(tag)} /noop`, { inherit: false });
  run(`docker cp ${container}:/out ${JSON.stringify(dir)}`, { inherit: false });
  const out = path.join(dir, "out");
  const missing = REQUIRED_OUT_PATHS.filter((entry) => !fs.existsSync(path.join(out, entry)));
  logInfo(`/out holds: ${fs.readdirSync(out).sort().join(", ")}`);
  if (missing.length > 0) {
    logError(`missing from /out: ${missing.join(", ")}`);
    process.exitCode = 1;
  } else {
    const html = fs.readFileSync(path.join(out, "index.html"), "utf8");
    const analytics = html.includes("udawg.com/analytics/script.js");
    logOk(`${tag} holds the static export (${REQUIRED_OUT_PATHS.join(", ")})`);
    logInfo(`analytics tag in index.html: ${analytics ? "yes" : "no"}`);
    if (keep) {
      logInfo(`copy kept at ${out}`);
    }
    boxDone("docker:assets:verify");
  }
} catch {
  logError(`docker:assets:verify failed. Build the image first with npm run docker:assets:build.`);
  process.exitCode = 1;
} finally {
  if (container) {
    try {
      run(`docker rm ${container}`, { inherit: false });
    } catch {
      logError(`could not remove container ${container}`);
    }
  }
  if (!keep) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}
