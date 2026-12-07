#!/usr/bin/env node

/** ==============================================================
 * 🌿 Publish develop
 * ---------------------------------------------------------------
 * Pushes the local `develop` branch to `origin` the first time,
 * right after `npm run setup` (git-flow init) on a new repository,
 * so `gf:feature:start` finds `origin/develop`. The pre-push hook
 * runs as usual. Skips when `origin/develop` already exists; later
 * changes reach develop only through pull requests.
 *
 * HOW TO RUN:
 *   npm run git:develop:publish
 *   node .devenv/tools/git/develop/publish.mjs
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * Author: Astitv Singh <https://github.com/astitvsingh>
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/**
 * npm script `git:develop:publish` — first push of develop.
 *
 * @module git-develop-publish
 */

import {
  boxBanner,
  boxDone,
  logError,
  logGo,
  logOk,
  logSkip,
  run,
} from "../../../lib/tool-lib.mjs";

boxBanner("🌿 git:develop:publish");
try {
  run("git rev-parse --verify --quiet refs/heads/develop", { inherit: false });
} catch {
  logError("No local develop branch. Run npm run setup (git-flow init) first.");
  process.exit(1);
}

let remote = "";
try {
  remote = run("git ls-remote --heads origin develop", { inherit: false });
} catch {
  logError("Could not reach origin.");
  process.exit(1);
}

if (remote) {
  logSkip("origin/develop already exists; nothing to push.");
} else {
  try {
    logGo("git push --set-upstream origin develop");
    run("git push --set-upstream origin develop");
    logOk("develop published to origin");
  } catch {
    logError("git:develop:publish failed");
    process.exit(1);
  }
}
boxDone("git:develop:publish");
