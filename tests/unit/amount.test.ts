/** ==============================================================
 * 🧪 Amount helper tests
 * ---------------------------------------------------------------
 * Checks bigint parsing and formatting, including 10²⁶-sized token
 * balances far beyond Number.MAX_SAFE_INTEGER.
 *
 * HOW TO RUN:
 *   npm run vitest:run
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * Author: Astitv Singh <https://github.com/astitvsingh>
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { describe, expect, it } from "vitest";
import { formatBaseUnits, formatSun, formatTokenBase, parseBaseUnits } from "../../src/lib/amount";

describe("parseBaseUnits", () => {
  it("reads decimal strings without losing precision", () => {
    expect(parseBaseUnits("240000000000000000000000001")).toBe(240000000000000000000000001n);
    expect(parseBaseUnits(" -5 ")).toBe(-5n);
    expect(parseBaseUnits(7n)).toBe(7n);
  });

  it("rejects fractions, exponents and empty input", () => {
    for (const bad of ["1.5", "1e6", "", "abc", "0x10"]) {
      expect(() => parseBaseUnits(bad)).toThrow(RangeError);
    }
  });
});

describe("formatBaseUnits", () => {
  it("groups the whole part and trims trailing zeros", () => {
    expect(formatBaseUnits(1234500000n, 6)).toBe("1,234.5");
    expect(formatBaseUnits(1000000n, 6)).toBe("1");
    expect(formatBaseUnits(1n, 6)).toBe("0.000001");
    expect(formatBaseUnits(0n, 6)).toBe("0");
    expect(formatBaseUnits(-2500000n, 6)).toBe("-2.5");
  });

  it("cuts extra fraction digits instead of rounding up", () => {
    expect(formatBaseUnits(1999999n, 6, 2)).toBe("1.99");
    expect(formatBaseUnits(1999999n, 6, 0)).toBe("1");
  });

  it("refuses a non-integer decimals value", () => {
    expect(() => formatBaseUnits(1n, 1.5)).toThrow(RangeError);
  });
});

describe("asset formatters", () => {
  it("formats sun as TRX", () => {
    expect(formatSun(123456789n)).toBe("123.456789");
  });

  it("formats token base units at full size", () => {
    expect(formatTokenBase(240000000000000000000000000n)).toBe("240,000,000,000,000,000,000");
  });
});
