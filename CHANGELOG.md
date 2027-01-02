# Changelog

## 0.5.2

### 🩹 Patch Changes

- dd81673: 📦 The package check works again

  - [🔧 Changed](#-changed)
  - [🐛 Fixed](#-fixed)

  #### 🔧 Changed
  - 🧪 The tests now run the real package check, in the blueprint and in every project made from it

  #### 🐛 Fixed
  - 🔍 `npm run npm:pack:smoke` looks for the files that `package.json` names, and no longer for a `dist/` folder that this package doesn't have

## 0.5.1

### 🩹 Patch Changes

- 8c6e32f: 🐛 A new project passes its own check

  - [🐛 Fixed](#-fixed-1)
  - [🧪 Tests](#-tests)

  #### 🐛 Fixed
  - 🧹 A project made with `init` no longer gets a test that only works inside the blueprint

  #### 🧪 Tests
  - 🏗️ The tests now create a project in `static` and in `server` mode, and run the tests of that project

## 0.5.0

### ✨ Minor Changes

- 6b2fc18: I made `npm run npm:publish:local` always reserve the package name with `0.0.0` (or a `0.0.0-<tag>` from `--version`), whatever `package.json` says, and restore `package.json` afterwards, so the real version stays for the release workflow with provenance. `npm run npm:deprecate:reservation` now takes several versions and defaults to `0.0.0` and `0.0.0-stage`.
- 0185fad: A new app can be a static export or a Next.js server. The init CLI asks for the mode, or takes `--mode static|server` (default `static`), and writes it to `configs/nextjs-mode.json`. `next.config.ts`, `nextjs:build` and `nextjs:start` follow the mode, and the new `docker:app:build`, `docker:app:verify` and `docker:app:push` build the `assets` image (static) or the `server` image (a standalone Next.js server with a health check). CI builds both modes, and the release workflow builds the image for the app's mode. The vendored init CLI is refreshed from ts-blueprint so it can ask the question.

## 0.4.0

### ✨ Minor Changes

- 2bba63d: I turned the template into the generic `@itsaorg/nextjs-blueprint`. It has itsaorg names and links, no UpDawg workspace rules in `.claude/`, and no project board settings. The API, auth and analytics URLs come from `NEXT_PUBLIC_*` variables with `localhost` defaults. It uses the uniform ts-blueprint issue forms, PR template and labels, with branch slugs of at most 50 characters. Images go to `ghcr.io/<owner>`. It now ships the ts-blueprint init CLI in `cli/`, so `npx @itsaorg/nextjs-blueprint my-site` scaffolds a private app, and the release workflow publishes the template to npm.
- 8028f66: ✨ I renamed the sample token helpers to neutral names: `TOKEN_DECIMALS` and `formatTokenBase()` replace `UDAWG_DECIMALS` and `formatUdawgBase()`, with the same behavior. Set `TOKEN_DECIMALS` to your token's decimals.

## 0.3.1

### 🩹 Patch Changes

- d272312: I ignore the AGENTS.md that Next.js generates, so a repo made from this template keeps a clean tree after next dev or next build.

## 0.3.0

### ✨ Minor Changes

- 1d3905d: I rename the Next.js scripts to nextjs:dev, nextjs:build and nextjs:start, add nextjs:typegen, nextjs:info and the create-next-app names dev, build, start and lint, and add the create-next-app basics (public/, globals.css, an app icon and a 404 page). nextjs:start now serves the per-segment prefetch files. Every dependency is refreshed, and the shared npm:deps:outdated, npm:deps:update and npm:deps:remove scripts are added.

## 0.2.0

### ✨ Minor Changes

- 771bd00: I add gf:release:backmerge (PR main into develop, merge commit), gh:run:watch for tag and branch runs, and the gh:pr:checks, gh:pr:edit and gh:comment:create scripts, and the issue forms now add new issues to the Master Roadmap board.

## 0.1.0

### ✨ Minor Changes

- 4ec3839: I add gh:repo:bootstrap, git:develop:publish, docker:assets:build, and docker:assets:verify, and gf:*:publish now takes the PR title and assignees from the linked issue when the body has no # title.
- 4ec7d6b: I make the v* release self-contained (check, build, verify and push the assets image to ghcr.io, then the GitHub Release), add docker:assets:push, and rewrite the README with diagrams for every part of the template.
- 2bad9c8: I turn the blueprint into the Next.js static-export template for www, admin, and dapp: output: export, the TEMPLATES §7 layout and analytics files, the assets-only Dockerfile, apiFetch with credentials: include for the .udawg.com cookie, bigint amount formatting for sun and UDAWG base units, and next:build, next:dev, next:serve, and npm:deps:add scripts.
