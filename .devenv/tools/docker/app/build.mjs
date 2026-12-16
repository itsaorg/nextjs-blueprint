#!/usr/bin/env node

/** ==============================================================
 * 🐳 docker:app:build
 * ---------------------------------------------------------------
 * Builds the release image for the app's mode: the `assets` target
 * (FROM scratch with /out) in static mode, or the `server` target
 * (the standalone Next.js server) in server mode. Tags it
 * `<package name>:local`, or `--tag <name>`. `--analytics` builds
 * the analytics tag in.
 *
 * HOW TO RUN:
 *   npm run docker:app:build
 *   npm run docker:app:build -- --analytics --tag ghcr.io/me/site:v1.0.0
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import {
  boxBanner,
  boxDone,
  forwardedArgs,
  logError,
  logGo,
  logOk,
  run,
} from "../../../lib/tool-lib.mjs";
import { resolveImageTag } from "../assets/lib.mjs";
import { nextjsMode } from "../../nextjs/mode/lib.mjs";

const args = forwardedArgs();
const tag = resolveImageTag(args);
const mode = nextjsMode();
const target = mode === "server" ? "server" : "assets";
const buildArgs = ["build", "--target", target, "--build-arg", `NEXTJS_MODE=${mode}`, "--tag", tag];
if (args.includes("--analytics")) {
  buildArgs.push("--build-arg", "NEXT_PUBLIC_ANALYTICS=1");
}
buildArgs.push(".");

boxBanner(`🐳 docker:app:build — ${tag} (${mode})`);
try {
  run("docker info --format {{.ServerVersion}}", { inherit: false });
} catch {
  logError("Docker is not running. Start Docker Desktop and try again.");
  process.exit(1);
}
try {
  const line = `docker ${buildArgs.map((part) => JSON.stringify(part)).join(" ")}`;
  logGo(line);
  run(line);
  logOk(`built ${tag} from the ${target} target. Check it with npm run docker:app:verify`);
  boxDone("docker:app:build");
} catch {
  logError("docker:app:build failed");
  process.exitCode = 1;
}
