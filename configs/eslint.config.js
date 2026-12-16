/** ==============================================================
 * 🧹 ESLint config
 * ---------------------------------------------------------------
 * Flat config for TypeScript, React (hooks), Next.js, JavaScript,
 * and Prettier.
 *
 * HOW TO RUN:
 *   npm run eslint:lint
 *
 * ---------------------------------------------------------------
 * Copyright 2025-2026 © Astitv Singh <https://github.com/astitvsingh>.
 * Author: Astitv Singh <https://github.com/astitvsingh>
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { fileURLToPath } from "node:url";
import eslint from "@eslint/js";
import tseslint from "typescript-eslint";
import nextPlugin from "@next/eslint-plugin-next";
import prettier from "eslint-plugin-prettier";
import reactHooks from "eslint-plugin-react-hooks";
import prettierConfig from "./.prettierrc.json" with { type: "json" };

export default tseslint.config(
  eslint.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  nextPlugin.configs["core-web-vitals"],
  reactHooks.configs.flat.recommended,
  {
    languageOptions: {
      parserOptions: {
        project: ["tsconfig.eslint.json"],
        tsconfigRootDir: fileURLToPath(new URL("..", import.meta.url)),
      },
    },
    plugins: { prettier },
    rules: {
      "prettier/prettier": ["error", prettierConfig],
    },
  },
  {
    files: ["**/*.js", "**/*.mjs"],
    extends: [tseslint.configs.disableTypeChecked],
    languageOptions: {
      globals: {
        URL: "readonly",
        console: "readonly",
        process: "readonly",
      },
    },
  },
  {
    ignores: [
      "cli/**",
      "dist/**",
      "coverage/**",
      "docs/**",
      "node_modules/**",
      "out/**",
      ".next/**",
      "next-env.d.ts",
    ],
  },
);
