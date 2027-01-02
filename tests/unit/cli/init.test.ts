/** ==============================================================
 * 🧪 Init CLI tests
 * ---------------------------------------------------------------
 * Creates a project in each mode from this folder, and runs the
 * tests and the type check of that project. The init CLI leaves
 * tests/unit/cli/ out, so these tests stay in the blueprint.
 *
 * HOW TO RUN:
 *   npm run vitest:run
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";

interface Manifest {
  blueprint?: { options: { name: string; choices: string[]; default: string }[] };
}

const root = process.cwd();
const folders: string[] = [];

/** Runs Node.js, and returns its exit code with everything that it wrote. */
function node(cwd: string, ...args: string[]): { status: number | null; text: string } {
  // The project must not take the settings of this test run.
  const env = Object.fromEntries(
    Object.entries(process.env).filter(
      ([name]) => !/^(VITEST|NODE_ENV$|NEXTJS_MODE$|GIT_)/.test(name),
    ),
  ) as NodeJS.ProcessEnv;
  const { status, stdout, stderr } = spawnSync(process.execPath, args, {
    ...{ cwd, env, encoding: "utf8" },
  });
  return { status, text: stdout + stderr };
}

const readJson = (...file: string[]): unknown =>
  JSON.parse(fs.readFileSync(path.join(...file), "utf8"));

afterEach(() => {
  for (const folder of folders.splice(0)) {
    // First the link alone, so that the packages behind it stay.
    fs.rmSync(path.join(folder, "app", "node_modules"), { force: true });
    fs.rmSync(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
});

describe("the mode option", () => {
  it("is declared for the init CLI with an overlay for server", () => {
    const { blueprint } = readJson(root, "package.json") as Manifest;
    expect(blueprint?.options).toEqual([
      expect.objectContaining({ name: "mode", choices: ["static", "server"], default: "static" }),
    ]);
    expect(readJson(root, "configs/nextjs-mode.json")).toMatchObject({ mode: "static" });
    expect(readJson(root, ".blueprint/mode/server/configs/nextjs-mode.json")).toMatchObject({
      mode: "server",
    });
  });
});

describe("a new project", () => {
  it.each(["static", "server"])(
    "passes its own tests in %s mode",
    (mode) => {
      const folder = fs.mkdtempSync(path.join(fs.realpathSync.native(os.tmpdir()), "nextjs-init-"));
      folders.push(folder);
      const app = path.join(folder, "app");
      const init = node(
        ...([root, "cli/main.js", "init", app, "--yes", "--mode", mode] as const),
        ...["--source", root, "--no-git", "--no-install"],
      );
      expect(init.status, init.text).toBe(0);
      expect(readJson(app, "configs/nextjs-mode.json")).toMatchObject({ mode });
      expect(readJson(app, "package.json")).not.toHaveProperty("blueprint");
      expect(fs.existsSync(path.join(app, "tests/unit/cli"))).toBe(false);

      fs.symlinkSync(path.join(root, "node_modules"), path.join(app, "node_modules"), "junction");
      const tests = node(
        ...([app, "node_modules/vitest/vitest.mjs", "run", "--config"] as const),
        "configs/vitest.config.ts",
      );
      expect(tests.status, tests.text).toBe(0);
    },
    120_000,
  );
});
