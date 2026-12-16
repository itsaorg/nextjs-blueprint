/** ==============================================================
 * 🧪 Next.js mode tests
 * ---------------------------------------------------------------
 * Hermetic tests for parseNextjsMode, which picks static or server
 * from configs/nextjs-mode.json and the NEXTJS_MODE override, and
 * for the blueprint option and overlay that the init CLI uses.
 *
 * HOW TO RUN:
 *   npm run vitest:run
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { NEXTJS_MODES, parseNextjsMode } from "../../.devenv/tools/nextjs/mode/lib.mjs";

describe("parseNextjsMode", () => {
  it("reads the config and defaults to static", () => {
    expect(parseNextjsMode('{ "mode": "server" }', undefined)).toBe("server");
    expect(parseNextjsMode('{ "mode": "static" }', "")).toBe("static");
    expect(parseNextjsMode("{}", undefined)).toBe("static");
    expect(parseNextjsMode(undefined, undefined)).toBe("static");
  });

  it("lets NEXTJS_MODE override the config", () => {
    expect(parseNextjsMode('{ "mode": "static" }', "server")).toBe("server");
  });

  it("refuses any other mode", () => {
    expect(() => parseNextjsMode('{ "mode": "edge" }', undefined)).toThrow(/static or server/);
    expect(() => parseNextjsMode(undefined, "export")).toThrow(/static or server/);
  });
});

describe("the mode option", () => {
  it("is declared for the init CLI with an overlay for server", () => {
    const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
    const [option] = pkg.blueprint.options;
    expect(option.name).toBe("mode");
    expect(option.choices).toEqual(NEXTJS_MODES);
    expect(option.default).toBe("static");
    const base = JSON.parse(fs.readFileSync("configs/nextjs-mode.json", "utf8"));
    const server = JSON.parse(
      fs.readFileSync(".blueprint/mode/server/configs/nextjs-mode.json", "utf8"),
    );
    expect(base.mode).toBe("static");
    expect(server.mode).toBe("server");
  });
});
