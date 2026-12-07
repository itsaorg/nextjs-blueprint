<!--
 Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 SPDX-License-Identifier: Apache-2.0
-->

# 🖼️ UpDawg Next.js Template (`com-udawg-tpl-nextjs`)

This is the GitHub template I use to create the three static UpDawg front ends: `com-udawg-www` (`udawg.com`), `com-udawg-admin` (`admin.udawg.com`), and `com-udawg-dapp` (`dapp.udawg.com`). It is derived from [`itsaorg/ts-blueprint`](https://github.com/itsaorg/ts-blueprint) and keeps its `.devenv`, Husky, Changesets, Git Flow scripts, and `npm run check`.

Each app is a Next.js static export (`output: "export"`, D12). `next build` writes a plain `out/` folder with no server code and no API routes. The release image is `FROM scratch` with only `/out`, and NGINX serves it from a read-only volume on `com-udawg-edge-vps-1`. The design lives in `com-udawg-infra` (`TEMPLATES.md` §7 and `PLAN.md` §4.3).

---

## 📑 Table of Contents

- [🖼️ UpDawg Next.js Template (`com-udawg-tpl-nextjs`)](#️-updawg-nextjs-template-com-udawg-tpl-nextjs)
  - [📑 Table of Contents](#-table-of-contents)
  - [🚀 1. Creating an App](#-1-creating-an-app)
  - [🔒 2. Auth, Amounts, and Analytics](#-2-auth-amounts-and-analytics)
  - [🧭 3. Scripts](#-3-scripts)
  - [📦 4. Release](#-4-release)
  - [📁 5. Layout](#-5-layout)

---

## 🚀 1. Creating an App

1. From this clone I run `npm run gh:repo:bootstrap -- <name>` with the app's name (`com-udawg-www`, `com-udawg-admin`, or `com-udawg-dapp`). It creates the private repo in `UdawgOrg` from this template and allows merge commits only. `--dry-run` prints the `gh` commands first.
2. I clone it into `com.udawg/` beside the other repositories, run `npm run setup`, then `npm run git:develop:publish` once so `origin/develop` exists for `gf:feature:start`.
3. I set the name, description, and repository URLs in `package.json`, `NOTICE`, and `.github/CITATION.cff`, and append the app's own `## 🎯 This Repository` section to `.claude/CLAUDE.md`.
4. `www` and `dapp` delete `src/app/analytics/`. `admin` keeps it: it is the analytics globe at `admin.udawg.com/analytics/`.
5. `www` and `dapp` build with `NEXT_PUBLIC_ANALYTICS=1`. `admin` leaves it unset (D19).

## 🔒 2. Auth, Amounts, and Analytics

- **Session.** `com-udawg-auth` sets the `HttpOnly; Secure; SameSite=Lax; Domain=.udawg.com` cookie. The app never sees a token. Every call to `api.udawg.com` or `auth.udawg.com` goes through `apiFetch` in `src/lib/api.ts`, which always sends `credentials: "include"` and throws `ApiError` on a non-2xx answer (`401` means sign in again). `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_AUTH_URL` override the defaults at build time.
- **Amounts.** Token and TRX amounts arrive as decimal strings of base units and stay `bigint` (D14). `parseBaseUnits` reads them. `formatSun` (TRX) and `formatUdawgBase` (UDAWG v1, 6 decimals) format them, and they are never mixed. No amount ever passes through a JavaScript `number`.
- **Wallet.** Buy, sell, stake, and rent are unsigned transactions from `@udawgorg/contracts`, signed in TronLink. The app holds no key and signs nothing.
- **Analytics.** `src/app/analytics-script.tsx` adds the cookieless `https://udawg.com/analytics/script.js` tag only when `NEXT_PUBLIC_ANALYTICS=1`.

## 🧭 3. Scripts

Every command runs through `npm run` or a `.devenv` script. The blueprint scripts are kept. These are the ones this template adds or changes:

| Script                                | What it does                                                                                       |
| :------------------------------------ | :------------------------------------------------------------------------------------------------- |
| `npm run next:dev`                    | Dev server with hot reload on `http://localhost:3000` (`-- --port 3001` to move it).               |
| `npm run next:build`                  | Static export into `out/`. Fails if `out/index.html` is missing. `npm run build` is the same step. |
| `npm run next:serve`                  | Serves `out/` on `http://localhost:3000` the way NGINX does. Run `next:build` first.               |
| `npm run check`                       | `tsc:typecheck`, `prettier:check`, `eslint:lint`, `layout:check`, `vitest:run`, then `next:build`. |
| `npm run npm:deps:add -- <spec>`      | Adds or upgrades a dependency and its lockfile entry (`-- --save-dev <spec>` for tooling).         |
| `npm run gh:project:status -- <n> <>` | Moves issue `<n>` to a column on the UpDawg Platform board.                                        |
| `npm run gh:repo:bootstrap -- <name>` | Creates `UdawgOrg/<name>` from this template with merge commits only (`--template` marks it one).  |
| `npm run git:develop:publish`         | First push of `develop` to `origin` on a new repo. Skips when it already exists.                   |
| `npm run docker:assets:build`         | Builds the `assets` image as `<package name>:local` (`-- --analytics` for www and dapp).           |
| `npm run docker:assets:verify`        | Copies `/out` out of the image and checks `index.html`, `404.html`, `_next/`, `analytics/`.        |
| `npm run clean:out` / `clean:next`    | Removes `out/` or `.next/`.                                                                        |

## 📦 4. Release

Before a tag, `npm run docker:assets:build` and `npm run docker:assets:verify` build and check the same image locally in Docker Desktop. `www` and `dapp` set `ARG NEXT_PUBLIC_ANALYTICS="1"` in their `Dockerfile`, so the release image carries the tracker tag.

A `v*` tag runs `.github/workflows/release.yml`, which calls the `com-udawg-infra` reusable release with `kind: assets`. It runs `npm run check`, builds the `Dockerfile` `assets` target, pushes `ghcr.io/udawgorg/<repo>:<tag>`, and runs `npm run deploy:static -- <app> <tag>` on the Swarm manager. `npm run deploy:static:rollback` puts the previous version back.

## 📁 5. Layout

```text
src/
├── app/
│   ├── layout.tsx            # root shell, mounts AnalyticsScript
│   ├── page.tsx              # placeholder home page
│   ├── analytics-script.tsx  # cookieless tracker, NEXT_PUBLIC_ANALYTICS=1 only
│   └── analytics/page.tsx    # admin only: globe.gl + wss://admin.udawg.com/analytics/ws
└── lib/
    ├── amount.ts             # bigint parse and format for sun and UDAWG base units
    ├── api.ts                # apiFetch with credentials: "include"
    └── api-error.ts          # ApiError for non-2xx answers
tests/unit/                   # vitest for src/lib
next.config.ts                # output: "export", unoptimized images, trailing slashes
Dockerfile                    # build stage, then FROM scratch with /out
```
