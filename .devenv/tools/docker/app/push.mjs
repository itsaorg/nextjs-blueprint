#!/usr/bin/env node

/** ==============================================================
 * 📤 docker:app:push
 * ---------------------------------------------------------------
 * Pushes the release image, in either mode, to its registry, and
 * `:latest` with `--latest`. Log in to the registry first.
 *
 * HOW TO RUN:
 *   npm run docker:app:push -- --tag ghcr.io/me/site:v1.0.0 --latest
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { forwardedArgs, runNpmScript } from "../../../lib/tool-lib.mjs";

process.exitCode = runNpmScript("docker:assets:push", forwardedArgs());
