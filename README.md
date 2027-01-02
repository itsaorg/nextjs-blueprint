<!--
 Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 SPDX-License-Identifier: Apache-2.0
-->

# 🖼️ Next.js Blueprint (`@itsaorg/nextjs-blueprint`)

[![CI](https://github.com/itsaorg/nextjs-blueprint/actions/workflows/ci.yml/badge.svg)](https://github.com/itsaorg/nextjs-blueprint/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/@itsaorg/nextjs-blueprint.svg)](https://www.npmjs.com/package/@itsaorg/nextjs-blueprint)
[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-26-brightgreen.svg)](https://nodejs.org/)

Start a Next.js 16 front end with one command, as a **static export** (a plain `out/` folder that any web server or CDN can serve) or as a **Next.js server** (server rendering, route handlers and middleware in a small Node image). It comes with a cookie-based API helper, `bigint` amount formatting, an optional cookieless analytics tag, a release image for either mode, and the full [`@itsaorg/ts-blueprint`](https://github.com/itsaorg/ts-blueprint) toolchain: strict TypeScript, ESLint, Prettier, Vitest, Husky, Changesets, Git Flow scripts and CI.

---

## 📑 Table of Contents

- [🖼️ Next.js Blueprint (`@itsaorg/nextjs-blueprint`)](#️-nextjs-blueprint-itsaorgnextjs-blueprint)
  - [📑 Table of Contents](#-table-of-contents)
  - [📋 1. Requirements](#-1-requirements)
  - [🚀 2. Quick Start](#-2-quick-start)
  - [🧰 3. Init CLI Options](#-3-init-cli-options)
  - [🧱 4. What Your App Has](#-4-what-your-app-has)
  - [🔒 5. Calling Your API](#-5-calling-your-api)
  - [💰 6. Showing Amounts](#-6-showing-amounts)
  - [📈 7. Analytics (Optional)](#-7-analytics-optional)
  - [⚙️ 8. Build-Time Settings](#️-8-build-time-settings)
  - [⌨️ 9. Everyday Commands](#️-9-everyday-commands)
  - [🐳 10. The Release Image](#-10-the-release-image)
  - [🚢 11. Releasing Your App](#-11-releasing-your-app)
  - [🏗️ 12. Or Use It as a GitHub Template](#️-12-or-use-it-as-a-github-template)
  - [📁 13. Layout](#-13-layout)
  - [🙋 14. Help](#-14-help)
  - [🤝 15. Contributing](#-15-contributing)
  - [📄 16. License](#-16-license)

---

## 📋 1. Requirements

- Node.js 26 and npm
- Git
- Docker, only for the release image
- Git Flow AVH, if you want the branch scripts (`npm run gf:*`)

On Windows, use Git Bash.

## 🚀 2. Quick Start

```bash
npx @itsaorg/nextjs-blueprint init my-site
cd my-site
npm run dev
```

The CLI asks for the package name, description, author, GitHub repository and the mode (press Enter for each default), copies this blueprint at the tag that matches the CLI's version, gives the new project its identity, starts a git repository with `main` and `develop`, and runs `npm run setup`. `npm run dev` then serves the app with hot reload on <http://localhost:3000>.

```mermaid
flowchart LR
    A["🧑 npx @itsaorg/nextjs-blueprint init my-site"] --> B["❓ name · description · author · repo · mode"]
    B --> C["📄 copy files · set identity"] --> D["🌿 git: main + develop"] --> E["🧰 npm run setup"] --> F["▶️ npm run dev"]
```

### Static export or server

| Mode               | Pick it when                                                                       | `npm run build` writes | Release image                                            |
| :----------------- | :--------------------------------------------------------------------------------- | :--------------------- | :------------------------------------------------------- |
| `static` (default) | Every page can be built ahead of time, and data comes from your API in the browser | `out/`                 | `FROM scratch` with `/out`, for NGINX or a CDN           |
| `server`           | You need rendering per request, route handlers or middleware                       | `.next/standalone/`    | `node:26-alpine` running the Next.js server on port 3000 |

```bash
npx @itsaorg/nextjs-blueprint init my-app --mode server
```

The mode lives in `configs/nextjs-mode.json`, and `next.config.ts`, `npm run build`, `npm run start` and the image scripts all read it. To switch an existing app, change that file.

To see the production build:

```bash
npm run build     # static: writes out/ · server: writes .next/standalone/
npm run start     # serves it on http://localhost:3000
```

Your app is private: its `package.json` gets `"private": true`, and it is released as a container image, not an npm package.

## 🧰 3. Init CLI Options

| Option                          | What it does                                                  |
| :------------------------------ | :------------------------------------------------------------ |
| `-y`, `--yes`                   | Takes every default and asks nothing.                         |
| `--name`, `--description`       | Sets the package name and description.                        |
| `--author`, `--repo <o/r>`      | Sets the author and the GitHub repository.                    |
| `--dry-run`                     | Shows what it would do and writes nothing.                    |
| `--force`                       | Replaces files that differ from the blueprint.                |
| `--no-git`, `--no-install`      | Skips the git repository or `npm run setup`.                  |
| `--mode <static\|server>`       | Picks a static export or a Next.js server (default `static`). |
| `--ref <tag>`, `--source <dir>` | Uses another tag, or a local copy of the blueprint.           |
| `-h`, `--help`                  | Lists every option.                                           |

Running it again in the same folder is safe: files that already match are skipped, and files you changed are kept unless you pass `--force`.

## 🧱 4. What Your App Has

| File                           | What it does                                                           |
| :----------------------------- | :--------------------------------------------------------------------- |
| `src/app/page.tsx`             | The home page. Start here.                                             |
| `src/app/layout.tsx`           | The root layout and global styles (system fonts, light and dark).      |
| `src/app/not-found.tsx`        | The 404 page, exported as `out/404.html`.                              |
| `src/app/icon.svg`             | The favicon. Replace it with yours.                                    |
| `src/lib/api.ts`               | `apiFetch`, the helper for calls to your API.                          |
| `src/lib/amount.ts`            | `bigint` formatting for token and TRX amounts.                         |
| `src/app/analytics-script.tsx` | The optional analytics tag.                                            |
| `src/app/analytics/page.tsx`   | An optional live globe of visitors (`globe.gl`), for an admin app.     |
| `next.config.ts`               | `output: "export"` or `"standalone"`, from `configs/nextjs-mode.json`. |
| `configs/nextjs-mode.json`     | The mode: `static` or `server`.                                        |

In static mode the app has no route handlers and no rendering at request time, so dynamic data comes from the browser calling your own API. In server mode you can add route handlers under `src/app/` and render per request.

## 🔒 5. Calling Your API

`apiFetch` in `src/lib/api.ts` always sends `credentials: "include"`, so the browser attaches your auth service's `HttpOnly` session cookie and the app never reads or stores a token. A non-2xx answer throws `ApiError`, and a `401` means the user should sign in again.

```mermaid
sequenceDiagram
    autonumber
    participant B as 🌐 Browser
    participant A as 🔐 Your auth service
    participant P as ⚙️ Your API

    B->>A: sign in
    A-->>B: Set-Cookie (HttpOnly; Secure; SameSite=Lax)
    B->>P: apiFetch("/me") with the cookie
    P-->>B: 200 JSON, or 401 to sign in again
```

If the app talks to a wallet, wallet actions are transactions that the wallet signs. The app holds no key.

## 💰 6. Showing Amounts

Token balances in base units easily pass what a JavaScript `number` holds exactly (2⁵³). Amounts arrive from your API as decimal strings and stay `bigint` in code. `formatBaseUnits(raw, decimals, maxFraction)` groups the whole part with commas, trims trailing zeros, and cuts extra fraction digits instead of rounding up. TRX (sun) and token base units have separate formatters, so they are never mixed.

## 📈 7. Analytics (Optional)

Set `NEXT_PUBLIC_ANALYTICS=1` at build time and the layout adds `<script src="<NEXT_PUBLIC_ANALYTICS_ORIGIN>/analytics/script.js" defer>`. Without it, the build has no tag. Use a tracker that sets no cookie and stores no client address.

The `/analytics` page loads `globe.gl` in the browser and draws live points from `NEXT_PUBLIC_ANALYTICS_WS_URL`. It suits an admin app. A public site can delete `src/app/analytics/` and remove `"analytics"` from `REQUIRED_OUT_PATHS` in `.devenv/tools/docker/assets/lib.mjs`.

## ⚙️ 8. Build-Time Settings

These are read when `next build` runs and are written into the static files.

| Variable                       | Default                            | What it sets                         |
| :----------------------------- | :--------------------------------- | :----------------------------------- |
| `NEXT_PUBLIC_API_URL`          | `http://localhost:4001`            | Your API's base URL                  |
| `NEXT_PUBLIC_AUTH_URL`         | `http://localhost:4000`            | Your auth service's base URL         |
| `NEXT_PUBLIC_ANALYTICS`        | unset                              | `1` adds the analytics tag           |
| `NEXT_PUBLIC_ANALYTICS_ORIGIN` | `http://localhost:4003`            | Where the analytics script is served |
| `NEXT_PUBLIC_ANALYTICS_WS_URL` | `ws://localhost:4003/analytics/ws` | The live feed for the globe page     |

## ⌨️ 9. Everyday Commands

| Command                         | What it does                                                               |
| :------------------------------ | :------------------------------------------------------------------------- |
| `npm run dev`                   | The dev server with hot reload on port 3000 (`-- --port 3001` to move it). |
| `npm run build`                 | Builds the app: `out/` (static) or `.next/standalone/` (server).           |
| `npm run start`                 | Serves the build on port 3000.                                             |
| `npm run check`                 | The full gate CI runs: typecheck, format, lint, layout, tests, build.      |
| `npm run vitest:run`            | Runs the tests.                                                            |
| `npm run npm:deps:add -- <pkg>` | Adds a dependency (`-- --save-dev <pkg>` for a dev one).                   |
| `npm run nextjs:mode`           | Prints the mode.                                                           |
| `npm run docker:app:build`      | Builds the release image for the mode (`-- --analytics` adds the tag).     |
| `npm run docker:app:verify`     | Checks the image: the files under `/out`, or the server answering `GET /`. |

Every tool runs through `npm run`. Your project's `.github/CONTRIBUTING.md` lists every script and the branch and release flow.

## 🐳 10. The Release Image

The `Dockerfile` builds the app in a Node stage, then ships one of two targets:

- **`assets`** (static): only `/out` in a `FROM scratch` image, with no shell, no Node and nothing to run. Mount it into a web server such as NGINX as a read-only volume, or copy `out/` straight to a CDN.
- **`server`** (server): the standalone Next.js server on `node:26-alpine`, run as the `node` user on port 3000 with a health check.

`npm run docker:app:build` picks the target for your mode.

## 🚢 11. Releasing Your App

A `v*` tag on `main` runs `.github/workflows/release.yml`. It runs `npm run check`, pushes the release image for your mode to `ghcr.io/<owner>/<repo>:<tag>` and `:latest`, and creates the GitHub Release.

```bash
npm run gf:release:start -- 1.0.0
npm run changeset:version
npm run gf:release:publish
npm run gf:release:finish
npm run git:tag:version -- --push
```

Deploying the image stays a separate step that you choose.

## 🏗️ 12. Or Use It as a GitHub Template

1. Open [itsaorg/nextjs-blueprint](https://github.com/itsaorg/nextjs-blueprint), click **Use this template**, tick **Include all branches**, and create a private repository.
2. Clone it and run `npm run setup`.
3. In `package.json`, set `name`, `description`, `repository`, `bugs` and `homepage`, set `"private": true`, and remove `bin`, `publishConfig` and `blueprint`. Delete the folders `cli/`, `.blueprint/` and `tests/unit/cli/`.
4. Set the title in `NOTICE` and `.github/CITATION.cff`.

The init CLI does all of this for you, so it is the shorter path.

## 📁 13. Layout

```text
src/
├── app/                      # pages, layout, 404, icon, analytics tag and globe page
└── lib/                      # apiFetch and the amount formatters
public/                       # static files served from the site root
tests/unit/                   # Vitest tests for src/lib
.devenv/                      # the scripts behind every npm run command
configs/nextjs-mode.json      # the mode: static or server
next.config.ts                # output: "export" or "standalone"
Dockerfile                    # build stage, then FROM scratch with /out
.github/workflows/            # ci.yml and release.yml
```

## 🙋 14. Help

- [How-to guides](.github/HOW-TO.md)
- [Support](.github/SUPPORT.md)
- [Security policy](.github/SECURITY.md)

## 🤝 15. Contributing

See [CONTRIBUTING](.github/CONTRIBUTING.md).

## 📄 16. License

[Apache-2.0](LICENSE). Please follow the [Code of Conduct](.github/CODE_OF_CONDUCT.md).
