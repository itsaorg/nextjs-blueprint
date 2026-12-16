/** ==============================================================
 * 💰 Amounts
 * ---------------------------------------------------------------
 * Parses and formats token and TRX amounts as bigint. APIs and
 * contract clients send amounts as decimal strings of base units; a
 * JavaScript number never holds one. TRX (sun) and token base units
 * keep separate helpers so they are never mixed. The sample token is
 * a 6-decimal TRC-20; set TOKEN_DECIMALS (and rename the helper) for
 * yours.
 *
 * HOW TO RUN:
 *   import { formatSun, formatTokenBase, parseBaseUnits } from "@/lib/amount";
 *   formatTokenBase(parseBaseUnits("1234567")); // "1.234567"
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * Author: Astitv Singh <https://github.com/astitvsingh>
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/** Decimals of TRX: 1 TRX = 1,000,000 sun. */
export const TRX_DECIMALS = 6;

/** Decimals of the sample TRC-20 token. Change it to your token's decimals. */
export const TOKEN_DECIMALS = 6;

/**
 * Reads a base-unit amount sent as a decimal string (or a bigint).
 *
 * @param value - Whole base units, e.g. "240000000000000000000000000".
 * @returns The amount as a bigint.
 * @throws {RangeError} When the value is not a whole decimal number.
 */
export function parseBaseUnits(value: string | bigint): bigint {
  if (typeof value === "bigint") return value;
  const text = value.trim();
  if (!/^-?\d+$/.test(text)) {
    throw new RangeError(`not a whole base-unit amount: ${JSON.stringify(value)}`);
  }
  return BigInt(text);
}

/**
 * Formats base units with a fixed number of decimals, trimming
 * trailing zeros and grouping the whole part with commas.
 *
 * @param raw - Amount in base units.
 * @param decimals - Decimals of the asset (a small whole number).
 * @param maxFraction - Most fraction digits to show; extra digits are cut, never rounded up.
 * @returns A display string such as "1,234.5".
 */
export function formatBaseUnits(raw: bigint, decimals: number, maxFraction = decimals): string {
  if (!Number.isInteger(decimals) || decimals < 0) {
    throw new RangeError(`decimals must be a whole number, got ${String(decimals)}`);
  }
  const negative = raw < 0n;
  const abs = negative ? -raw : raw;
  const scale = 10n ** BigInt(decimals);
  const whole = (abs / scale).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const fraction = (abs % scale)
    .toString()
    .padStart(decimals, "0")
    .slice(0, Math.max(0, maxFraction))
    .replace(/0+$/, "");
  return `${negative ? "-" : ""}${whole}${fraction ? `.${fraction}` : ""}`;
}

/**
 * Formats a TRX amount held in sun.
 *
 * @param sun - TRX base units.
 * @param maxFraction - Most fraction digits to show.
 * @returns A display string in TRX.
 */
export function formatSun(sun: bigint, maxFraction = TRX_DECIMALS): string {
  return formatBaseUnits(sun, TRX_DECIMALS, maxFraction);
}

/**
 * Formats a token amount held in base units.
 *
 * @param base - Token base units.
 * @param maxFraction - Most fraction digits to show.
 * @returns A display string in token units.
 */
export function formatTokenBase(base: bigint, maxFraction = TOKEN_DECIMALS): string {
  return formatBaseUnits(base, TOKEN_DECIMALS, maxFraction);
}
