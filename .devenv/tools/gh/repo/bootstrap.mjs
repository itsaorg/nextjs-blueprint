#!/usr/bin/env node

/** ==============================================================
 * 🧬 GitHub repo bootstrap
 * ---------------------------------------------------------------
 * Creates a private repository in --owner from a GitHub template
 * (this repo by default), then applies the blueprint settings: merge
 * commits only (no squash, no rebase), no wiki, and branches kept
 * after merge so the Git Flow finish scripts delete them. Pass
 * `--template` to mark the new repo itself as a GitHub template.
 * Safe to re-run: an existing repo skips the create step and only
 * gets the settings. `--dry-run` prints the gh commands.
 *
 * HOW TO RUN:
 *   npm run gh:repo:bootstrap -- my-site --owner my-org
 *   npm run gh:repo:bootstrap -- my-app --owner my-org --description "app.example.com"
 *   npm run gh:repo:bootstrap -- my-template --owner my-org --from itsaorg/ts-blueprint --template
 *   npm run gh:repo:bootstrap -- my-admin --owner my-org --dry-run
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * Author: Astitv Singh <https://github.com/astitvsingh>
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/**
 * npm script `gh:repo:bootstrap` — create from template + blueprint repo settings.
 *
 * @module gh-repo-bootstrap
 */

import {
  boxBanner,
  boxDone,
  forwardedArgs,
  logError,
  logGo,
  logOk,
  logSkip,
  run,
} from "../../../lib/tool-lib.mjs";

const args = forwardedArgs();

/**
 * Reads the value after a flag.
 *
 * @param {string} flag - Flag name, e.g. `--from`.
 * @param {string} fallback - Value when the flag is absent.
 * @returns {string} Flag value.
 */
function option(flag, fallback) {
  const at = args.indexOf(flag);
  return at === -1 ? fallback : String(args[at + 1] ?? "");
}

const valued = new Set(["--owner", "--from", "--description"]);
const name = args.find((arg, index) => !arg.startsWith("--") && !valued.has(args[index - 1] ?? ""));
const owner = option("--owner", "");
const from = option("--from", "itsaorg/nextjs-blueprint");
const description = option("--description", "");
const markTemplate = args.includes("--template");
const dryRun = args.includes("--dry-run");

if (!name || !/^[A-Za-z0-9._-]+$/.test(name) || !owner || !from) {
  logError("Usage: npm run gh:repo:bootstrap -- <repo-name> --owner O [--from O/R] [--template]");
  process.exit(1);
}

const slug = `${owner}/${name}`;

/**
 * Runs or prints one gh command.
 *
 * @param {string[]} parts - gh arguments.
 * @returns {void}
 */
function gh(parts) {
  const line = `gh ${parts.map((part) => JSON.stringify(part)).join(" ")}`;
  logGo(line);
  if (!dryRun) {
    run(line);
  }
}

boxBanner(`🧬 gh:repo:bootstrap — ${slug}`);
try {
  let exists = false;
  try {
    run(`gh repo view ${JSON.stringify(slug)} --json name`, { inherit: false });
    exists = true;
  } catch {
    exists = false;
  }

  if (exists) {
    logSkip(`${slug} already exists; applying settings only.`);
  } else {
    const create = ["repo", "create", slug, "--private", "--template", from];
    if (description) {
      create.push("--description", description);
    }
    gh(create);
  }

  const edit = [
    "repo",
    "edit",
    slug,
    "--enable-merge-commit",
    "--enable-squash-merge=false",
    "--enable-rebase-merge=false",
    "--delete-branch-on-merge=false",
    "--enable-wiki=false",
  ];
  if (markTemplate) {
    edit.push("--template");
  }
  gh(edit);

  logOk(
    dryRun
      ? "dry run: nothing changed"
      : `${slug} is ready. Clone it, run npm run setup, then npm run git:develop:publish.`,
  );
  boxDone("gh:repo:bootstrap");
} catch {
  logError("gh:repo:bootstrap failed");
  process.exitCode = 1;
}
