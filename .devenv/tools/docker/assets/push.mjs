#!/usr/bin/env node

/** ==============================================================
 * 📤 Docker assets push
 * ---------------------------------------------------------------
 * Pushes an assets image built by docker:assets:build to its
 * registry (ghcr.io in release.yml). `--latest` also tags the same
 * image `:latest` and pushes that. The registry login happens
 * before this runs (docker/login-action in CI, `docker login` once
 * on a laptop); this script never handles a token.
 *
 * HOW TO RUN:
 *   npm run docker:assets:push -- --tag ghcr.io/udawgorg/com-udawg-www:v0.1.0
 *   npm run docker:assets:push -- --tag ghcr.io/udawgorg/com-udawg-www:v0.1.0 --latest
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * Author: Astitv Singh <https://github.com/astitvsingh>
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/**
 * npm script `docker:assets:push` — push the assets image (and :latest).
 *
 * @module docker-assets-push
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
if (!args.includes("--tag") || !tag.includes("/")) {
  logError(
    "Pass --tag <registry>/<owner>/<name>:<version>, e.g. ghcr.io/udawgorg/com-udawg-www:v0.1.0",
  );
  process.exit(1);
}
const refs = [tag];
if (args.includes("--latest")) {
  const latest = `${tag.slice(0, tag.lastIndexOf(":"))}:latest`;
  logGo(`docker tag ${tag} ${latest}`);
  try {
    run(`docker tag ${JSON.stringify(tag)} ${JSON.stringify(latest)}`);
  } catch {
    logError(`could not tag ${latest}`);
    process.exit(1);
  }
  refs.push(latest);
}

boxBanner(`📤 docker:assets:push — ${tag}`);
try {
  for (const ref of refs) {
    logGo(`docker push ${ref}`);
    run(`docker push ${JSON.stringify(ref)}`);
  }
  logOk(`pushed ${refs.join(", ")}`);
  boxDone("docker:assets:push");
} catch {
  logError("docker:assets:push failed");
  process.exitCode = 1;
}
