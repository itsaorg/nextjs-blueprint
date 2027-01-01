/** ==============================================================
 * 🧪 Next.js mode tests
 * ---------------------------------------------------------------
 * Hermetic tests for parseNextjsMode, which picks static or server
 * from configs/nextjs-mode.json and the NEXTJS_MODE override.
 *
 * HOW TO RUN:
 *   npm run vitest:run
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { describe, expect, it } from "vitest";
import { parseNextjsMode } from "../../.devenv/tools/nextjs/mode/lib.mjs";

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
