#!/usr/bin/env node

/** ==============================================================
 * 🐳 Docker assets build
 * ---------------------------------------------------------------
 * Builds the Dockerfile `assets` target: a `FROM scratch` image that
 * holds only the static export in /out, the same image release.yml
 * pushes with `kind: assets`. Tags it `<package name>:local` (or
 * `--tag <name>`). Pass `--analytics` to build with
 * NEXT_PUBLIC_ANALYTICS=1 the way www and dapp do. Docker Desktop
 * (or another engine) must be running.
 *
 * HOW TO RUN:
 *   npm run docker:assets:build
 *   npm run docker:assets:build -- --tag com-udawg-www:local --analytics
 *   node .devenv/tools/docker/assets/build.mjs
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * Author: Astitv Singh <https://github.com/astitvsingh>
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/**
 * npm script `docker:assets:build` — build the assets-only image.
 *
 * @module docker-assets-build
 */

import {
  boxBanner,
  boxDone,
  forwardedArgs,
  logError,
  logGo,
  logOk,
  run,
} from "../../../lib/tool-lib.mjs";
import { resolveImageTag } from "./lib.mjs";

const args = forwardedArgs();
const tag = resolveImageTag(args);
const buildArgs = ["build", "--target", "assets", "--tag", tag];
if (args.includes("--analytics")) {
  buildArgs.push("--build-arg", "NEXT_PUBLIC_ANALYTICS=1");
}
buildArgs.push(".");

boxBanner(`🐳 docker:assets:build — ${tag}`);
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
  logOk(`built ${tag}. Check it with npm run docker:assets:verify`);
  boxDone("docker:assets:build");
} catch {
  logError("docker:assets:build failed");
  process.exitCode = 1;
}
