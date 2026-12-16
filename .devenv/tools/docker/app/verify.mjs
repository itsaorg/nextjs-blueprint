#!/usr/bin/env node

/** ==============================================================
 * 🔍 docker:app:verify
 * ---------------------------------------------------------------
 * Checks the release image for the app's mode. In static mode it
 * runs docker:assets:verify (the files under /out). In server mode
 * it starts the image, waits for `GET /` to answer 200, and
 * removes the container.
 *
 * HOW TO RUN:
 *   npm run docker:app:verify
 *   npm run docker:app:verify -- --tag ghcr.io/me/site:v1.0.0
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
  logOk,
  run,
  runNpmScript,
  sleep,
} from "../../../lib/tool-lib.mjs";
import { resolveImageTag } from "../assets/lib.mjs";
import { nextjsMode } from "../../nextjs/mode/lib.mjs";

const args = forwardedArgs();

if (nextjsMode() === "static") {
  process.exitCode = runNpmScript("docker:assets:verify", args);
} else {
  const tag = resolveImageTag(args);
  const port = 3999;
  let container = "";
  boxBanner(`🔍 docker:app:verify — ${tag} (server)`);
  try {
    container = run(`docker run -d -p 127.0.0.1:${port}:3000 ${JSON.stringify(tag)}`, {
      inherit: false,
    });
    let status = 0;
    for (let attempt = 0; attempt < 30 && status !== 200; attempt++) {
      await sleep(1000);
      try {
        status = (await globalThis.fetch(`http://127.0.0.1:${port}/`)).status;
      } catch {
        status = 0;
      }
    }
    if (status === 200) {
      logOk(`${tag} answers GET / with 200`);
      boxDone("docker:app:verify");
    } else {
      logError(`${tag} did not answer GET / with 200 within 30 seconds`);
      process.exitCode = 1;
    }
  } catch {
    logError("docker:app:verify failed. Build the image first with npm run docker:app:build.");
    process.exitCode = 1;
  } finally {
    if (container) {
      try {
        run(`docker rm -f ${container}`, { inherit: false });
      } catch {
        logError(`could not remove container ${container}`);
      }
    }
  }
}
