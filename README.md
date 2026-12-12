<!--
 Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 SPDX-License-Identifier: Apache-2.0
-->

# 🖼️ UpDawg Next.js Template (`com-udawg-tpl-nextjs`)

This is the GitHub template I use to create the three static UpDawg front ends: `com-udawg-www` (`udawg.com`), `com-udawg-admin` (`admin.udawg.com`), and `com-udawg-dapp` (`dapp.udawg.com`). It is derived from [`itsaorg/ts-blueprint`](https://github.com/itsaorg/ts-blueprint) and keeps its `.devenv`, Husky, Changesets, Git Flow scripts, and `npm run check`.

Each app is a Next.js 16 static export (`output: "export"`, decision D12). `next build` writes a plain `out/` folder with no server code and no API routes. A `v*` tag ships that folder as an assets-only image (`FROM scratch` with `/out`), and NGINX serves it from a read-only volume on `com-udawg-edge-vps-1`. The design lives in `com-udawg-infra` (`manuals/TEMPLATES.md` §7, `manuals/PLAN.md` §4.3).

---

## 📑 Table of Contents

- [🖼️ UpDawg Next.js Template (`com-udawg-tpl-nextjs`)](#️-updawg-nextjs-template-com-udawg-tpl-nextjs)
  - [📑 Table of Contents](#-table-of-contents)
  - [🗺️ 1. Where the Template Sits](#️-1-where-the-template-sits)
  - [🚀 2. Creating an App](#-2-creating-an-app)
  - [🔒 3. Session Cookie and API Calls](#-3-session-cookie-and-api-calls)
  - [💰 4. Amounts as `bigint`](#-4-amounts-as-bigint)
  - [📈 5. Analytics](#-5-analytics)
  - [🧭 6. Scripts](#-6-scripts)
  - [🌿 7. Git Flow](#-7-git-flow)
  - [✅ 8. CI and Release](#-8-ci-and-release)
  - [🐳 9. The Assets Image](#-9-the-assets-image)
  - [📁 10. Layout](#-10-layout)

---

## 🗺️ 1. Where the Template Sits

The template produces static files only. Everything dynamic comes from the browser talking to `auth.udawg.com`, `api.udawg.com`, TronLink, and the analytics endpoint on `udawg.com`.

```mermaid
flowchart LR
    subgraph Repo["📦 com-udawg-tpl-nextjs"]
        Src["src/app + src/lib"] --> Build["npm run nextjs:build"]
        Build --> Out["out/ (HTML, JS, CSS)"]
    end
    Out --> Image["🐳 assets image<br/>FROM scratch /out"]
    Image --> GHCR["ghcr.io/udawgorg"]
    GHCR --> Edge["🌐 com-udawg-edge-vps-1<br/>NGINX read-only volume"]
    Edge --> Browser["🧑 Browser"]
    Browser -->|"cookie, credentials: include"| Auth["🔐 auth.udawg.com"]
    Browser -->|"cookie, credentials: include"| API["⚙️ api.udawg.com"]
    Browser -->|"sign unsigned tx"| TronLink["👛 TronLink"]
    Browser -->|"cookieless hit (www, dapp)"| Analytics["📈 udawg.com/analytics"]

    classDef repo fill:#1e3a8a,stroke:#93c5fd,color:#ffffff
    classDef ship fill:#7c2d12,stroke:#fdba74,color:#ffffff
    classDef edge fill:#14532d,stroke:#86efac,color:#ffffff
    classDef svc fill:#581c87,stroke:#d8b4fe,color:#ffffff
    classDef user fill:#0f766e,stroke:#5eead4,color:#ffffff
    class Src,Build,Out repo
    class Image,GHCR ship
    class Edge edge
    class Auth,API,TronLink,Analytics svc
    class Browser user
```

## 🚀 2. Creating an App

Each app is a copy of this template that keeps or removes a few parts. `admin` keeps the analytics globe and builds without the tracker. `www` and `dapp` remove the globe and build with the tracker.

```mermaid
flowchart TD
    T["🖼️ com-udawg-tpl-nextjs"] -->|"npm run gh:repo:bootstrap -- com-udawg-www"| W["🏠 com-udawg-www<br/>udawg.com"]
    T -->|"npm run gh:repo:bootstrap -- com-udawg-admin"| A["🛠️ com-udawg-admin<br/>admin.udawg.com"]
    T -->|"npm run gh:repo:bootstrap -- com-udawg-dapp"| D["💱 com-udawg-dapp<br/>dapp.udawg.com"]
    W --> W1["delete src/app/analytics/<br/>NEXT_PUBLIC_ANALYTICS=1"]
    A --> A1["keep src/app/analytics/ (globe.gl)<br/>tracker unset (D19)"]
    D --> D1["delete src/app/analytics/<br/>NEXT_PUBLIC_ANALYTICS=1"]

    classDef tpl fill:#1e3a8a,stroke:#93c5fd,color:#ffffff
    classDef www fill:#065f46,stroke:#6ee7b7,color:#ffffff
    classDef admin fill:#9a3412,stroke:#fdba74,color:#ffffff
    classDef dapp fill:#6b21a8,stroke:#d8b4fe,color:#ffffff
    class T tpl
    class W,W1 www
    class A,A1 admin
    class D,D1 dapp
```

1. From this clone I run `npm run gh:repo:bootstrap -- <name>`. It creates the private repo in `UdawgOrg` from this template and allows merge commits only. `--dry-run` prints the `gh` commands first.
2. I clone the new repo into `com.udawg/` beside the others, run `npm run setup`, then `npm run git:develop:publish` once so `origin/develop` exists for `gf:feature:start`.
3. I set the name, description, and URLs in `package.json`, `NOTICE`, and `.github/CITATION.cff`, and append the app's own `## 🎯 This Repository` section to `.claude/CLAUDE.md`.
4. `www` and `dapp` delete `src/app/analytics/`, drop `"analytics"` from `REQUIRED_OUT_PATHS` in `.devenv/tools/docker/assets/lib.mjs`, and build their release image with `docker:assets:build -- --analytics`. `admin` keeps all three as they are.
5. I run `npm run gh:pr:dependabot -- list` and merge what Dependabot opened. A template released after `npm run npm:deps:update` leaves little or nothing there.

## 🔒 3. Session Cookie and API Calls

`com-udawg-auth` sets the session cookie on `.udawg.com` after the TronLink signature check. The cookie is `HttpOnly; Secure; SameSite=Lax`, so the app never sees or stores a token. Every call goes through `apiFetch` in `src/lib/api.ts`, which always sends `credentials: "include"`, even when the caller passes something else. A non-2xx answer throws `ApiError`, and a `401` means the user signs in again.

```mermaid
sequenceDiagram
    autonumber
    participant App as 🖼️ Static app (*.udawg.com)
    participant TL as 👛 TronLink
    participant Auth as 🔐 auth.udawg.com
    participant API as ⚙️ api.udawg.com

    App->>Auth: apiFetch("/v1/auth/tron/nonce", ..., AUTH_URL)
    Auth-->>App: Message to sign
    App->>TL: Ask the user to sign
    TL-->>App: Signature
    App->>Auth: apiFetch("/v1/auth/tron/verify", ..., AUTH_URL)
    Auth-->>App: Set-Cookie udawg_session (Domain=.udawg.com, HttpOnly, Secure)
    Note over App: No token in JS or localStorage
    App->>API: apiFetch("/v1/me") with the cookie
    alt Session valid
        API-->>App: 200 JSON (amounts as decimal strings)
    else Missing or expired
        API-->>App: 401 → ApiError → sign in again
    end
```

`NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_AUTH_URL` change the default `https://api.udawg.com` and `https://auth.udawg.com` at build time. Wallet actions (buy, sell, stake, rent) are unsigned transactions from `@udawgorg/contracts`, signed in TronLink. The app holds no key and signs nothing.

## 💰 4. Amounts as `bigint`

UDAWG v1 balances reach about 2.4 × 10²⁶ base units, far past `Number.MAX_SAFE_INTEGER` (decision D14). Amounts arrive as decimal strings and never pass through a JavaScript `number`. TRX (sun) and UDAWG base units have separate formatters, so they are never mixed.

```mermaid
flowchart LR
    JSON["📨 API / contracts<br/>&quot;240000000000000000000000000&quot;"] --> Parse["parseBaseUnits()<br/>whole digits only"]
    Parse --> Big["🔢 bigint"]
    Big --> Sun["formatSun()<br/>TRX, 6 decimals"]
    Big --> Udawg["formatUdawgBase()<br/>UDAWG, 6 decimals"]
    Sun --> UI1["123.456789"]
    Udawg --> UI2["240,000,000,000,000,000,000"]
    Parse -.->|"1.5, 1e6, 0x10, empty"| Err["❌ RangeError"]

    classDef io fill:#334155,stroke:#cbd5e1,color:#ffffff
    classDef fn fill:#1d4ed8,stroke:#93c5fd,color:#ffffff
    classDef big fill:#a16207,stroke:#fde047,color:#ffffff
    classDef bad fill:#b91c1c,stroke:#fca5a5,color:#ffffff
    class JSON,UI1,UI2 io
    class Parse,Sun,Udawg fn
    class Big big
    class Err bad
```

`formatBaseUnits(raw, decimals, maxFraction)` groups the whole part with commas, trims trailing zeros, and cuts extra fraction digits instead of rounding up.

## 📈 5. Analytics

`src/app/analytics-script.tsx` adds `<script src="https://udawg.com/analytics/script.js" defer>` only when the build sets `NEXT_PUBLIC_ANALYTICS=1`. The value is inlined at build time, so each export either has the tag or does not. The tracker sets no cookie, and `com-udawg-analytics` keeps the city-level location and drops the address (D19).

```mermaid
sequenceDiagram
    autonumber
    participant B as 🧑 Browser on www or dapp
    participant N as 🌐 udawg.com (NGINX)
    participant S as 📈 com-udawg-analytics
    participant Adm as 🛠️ admin.udawg.com/analytics/

    B->>N: GET /analytics/script.js
    N->>S: proxy
    B->>N: POST /analytics/collect (first hit, no cookie)
    N->>S: proxy → GeoLite2 city lookup, address dropped
    B-->>S: wss://udawg.com/analytics/ws (open tab)
    S-->>Adm: wss://admin.udawg.com/analytics/ws (Zero Trust)
    Note over Adm: globe.gl plots { lat, lng } points
```

The admin page loads `globe.gl` with a dynamic import after mount, because three.js needs the browser and cannot run while the static pages are generated.

## 🧭 6. Scripts

Every command runs through `npm run` or a `.devenv` script. The blueprint scripts are kept. This map shows the scripts this template adds or changes.

```mermaid
flowchart LR
    subgraph Dev["🧪 Develop"]
        dev["nextjs:dev"]
        build["nextjs:build / build"]
        serve["nextjs:start"]
        start2["dev · build · start · lint"]
        typegen["nextjs:typegen · nextjs:info"]
        deps["npm:deps:add · outdated · update · remove"]
    end
    subgraph Gate["✅ Gate"]
        check["check"] --> tc["tsc:typecheck"] --> pc["prettier:check"] --> el["eslint:lint"] --> lc["layout:check"] --> vt["vitest:run"] --> nb["nextjs:build"]
    end
    subgraph Ship["🐳 Image"]
        db["docker:assets:build"] --> dv["docker:assets:verify"] --> dp["docker:assets:push"]
    end
    subgraph Repo["🧬 Repo and board"]
        boot["gh:repo:bootstrap"]
        devpub["git:develop:publish"]
        board["gh:project:status"]
        watch["gh:pr:checks · gh:run:watch"]
        back["gf:release:backmerge"]
    end

    classDef dev fill:#0e7490,stroke:#67e8f9,color:#ffffff
    classDef gate fill:#15803d,stroke:#86efac,color:#ffffff
    classDef ship fill:#c2410c,stroke:#fdba74,color:#ffffff
    classDef repo fill:#7e22ce,stroke:#d8b4fe,color:#ffffff
    class dev,build,serve,start2,typegen,deps dev
    class check,tc,pc,el,lc,vt,nb gate
    class db,dv,dp ship
    class boot,devpub,board,watch,back repo
```

| Script                                     | What it does                                                                                         |
| :----------------------------------------- | :--------------------------------------------------------------------------------------------------- |
| `npm run nextjs:dev`                       | Dev server with hot reload on `http://localhost:3000` (`-- --port 3001` to move it).                 |
| `npm run nextjs:build`                     | Static export into `out/`. Fails if `out/index.html` is missing. `npm run build` is the same step.   |
| `npm run nextjs:start`                     | Serves `out/` on `http://localhost:3000` the way NGINX does (`next start` cannot serve an export).   |
| `npm run check`                            | `tsc:typecheck`, `prettier:check`, `eslint:lint`, `layout:check`, `vitest:run`, then `nextjs:build`. |
| `npm run npm:deps:add -- <spec>`           | Adds or upgrades a dependency and its lockfile entry (`-- --save-dev <spec>` for tooling).           |
| `npm run npm:deps:outdated`                | Lists dependencies that are behind; `-- --strict` fails when any are.                                |
| `npm run npm:deps:update`                  | Moves dependencies to the newest version in their major. Run it before every template release.       |
| `npm run npm:deps:remove -- <name>`        | Removes a dependency and its lockfile entry.                                                         |
| `npm run nextjs:typegen`                   | Writes the route, page and layout types into `.next/types` without a full build.                     |
| `npm run nextjs:info`                      | Prints the system and Next.js versions a Next.js bug report asks for.                                |
| `npm run dev` / `build` / `start` / `lint` | The `create-next-app` names: `nextjs:dev`, `nextjs:build`, `nextjs:start` and `eslint:lint`.         |
| `npm run docker:assets:build`              | Builds the `assets` image as `<package name>:local` (`-- --analytics`, `-- --tag <ref>`).            |
| `npm run docker:assets:verify`             | Copies `/out` out of the image and checks `index.html`, `404.html`, `_next/`, `analytics/`.          |
| `npm run docker:assets:push -- --tag <r>`  | Pushes the image to its registry, and `:latest` with `--latest`. Log in first.                       |
| `npm run gh:repo:bootstrap -- <name>`      | Creates `UdawgOrg/<name>` from this template with merge commits only (`--template` marks it one).    |
| `npm run git:develop:publish`              | First push of `develop` to `origin` on a new repo. Skips when it already exists.                     |
| `npm run gh:project:status -- <n> <col>`   | Moves issue `<n>` to a column on the UpDawg Platform board. `gf:*:start` does this by itself.        |
| `npm run gh:pr:checks -- <n> --watch`      | Waits for a pull request's checks and fails if one fails.                                            |
| `npm run gh:pr:edit` / `gh:comment:create` | Edits a pull request (title, body, assignee) or posts a comment.                                     |
| `npm run gh:run:watch -- <workflow> <ref>` | Waits for the newest run of a workflow on a branch or tag and fails if it fails.                     |
| `npm run gf:release:backmerge`             | After a release, PR from `main` into `develop`, checks, merge commit (`-- --no-merge` to stop).      |
| `npm run clean:out` / `npm run clean:next` | Removes `out/` or `.next/`.                                                                          |

## 🌿 7. Git Flow

`main` holds released versions and `develop` holds the next one. Work starts from an issue, runs on a `feature/<issue>-<slug>` branch, and lands in `develop` through a pull request merged with a merge commit. A release branch bumps the version with Changesets, merges into `main`, and is tagged `v<version>`.

```mermaid
%%{init: {"theme": "base", "themeVariables": {"git0": "#2563eb", "git1": "#16a34a", "git2": "#ea580c", "git3": "#9333ea", "gitBranchLabel0": "#ffffff", "gitBranchLabel1": "#ffffff", "gitBranchLabel2": "#ffffff", "gitBranchLabel3": "#ffffff"}}}%%
gitGraph
    commit id: "Initial commit"
    branch develop
    checkout develop
    branch feature/5-docs
    checkout feature/5-docs
    commit id: "feat: ..."
    checkout develop
    merge feature/5-docs id: "Merge PR"
    branch release/0.1.0
    checkout release/0.1.0
    commit id: "changeset:version"
    checkout main
    merge release/0.1.0 tag: "v0.1.0"
    checkout develop
    merge main id: "gf:release:backmerge"
```

```bash
npm run gf:feature:start -- <issue>-<slug>             # branch off develop, card to In Progress
npm run changeset:add                                  # skip only for docs and chores
npm run check                                          # the same gate as CI
npm run gf:feature:publish -- --body-file .git/pr-body.md
npm run gf:feature:finish -- --allow-unapproved --pr <n> --merge
npm run gf:release:start -- <x.y.z>                    # then npm run changeset:version
npm run gf:release:publish
npm run gf:release:finish -- --allow-unapproved --pr <n> --merge
npm run git:tag:version -- --push                      # on main: starts release.yml
npm run gh:run:watch -- release.yml v<x.y.z>
npm run gf:release:backmerge                           # PR main → develop, merge commit
```

`gf:release:finish` merges the release into `main` and deletes the release branch, but does not touch `develop`. `gf:release:backmerge` opens a pull request from `main` into `develop` (or reuses the open one), waits for its checks, and merges it with a merge commit, so `develop` carries the version and the CHANGELOG entry. Pull request checks use `npm run gh:pr:checks -- <n> --watch`, and `gh:pr:edit` and `gh:comment:create` change a PR or post a comment without a raw `gh` command.

Publishing takes the PR title and assignees from the linked issue when the body has no `#` heading.

## ✅ 8. CI and Release

`ci.yml` runs `npm run check` on every pull request and on pushes to `main` and `develop`. `release.yml` runs on a `v*` tag. Both install Node 26 from `.nvmrc` with `npm clean-install`.

```mermaid
flowchart TD
    PR["🔀 PR or push to main/develop"] --> CI["ci.yml"]
    CI --> Setup1["setup: Node 26 + npm clean-install"] --> Check1["npm run check"]
    Tag["🏷️ v* tag<br/>npm run git:tag:version -- --push"] --> REL["release.yml"]
    REL --> Setup2["setup: Node 26 + npm clean-install"] --> Check2["npm run check"]
    Check2 --> DB["npm run docker:assets:build<br/>--tag ghcr.io/udawgorg/&lt;repo&gt;:&lt;tag&gt;"]
    DB --> DV["npm run docker:assets:verify"]
    DV --> Login["docker/login-action<br/>ghcr.io + GITHUB_TOKEN"]
    Login --> DP["npm run docker:assets:push --latest"]
    DP --> GR["📢 GitHub Release<br/>generated notes"]
    DP -.->|"later, INFRA-05"| Deploy["npm run deploy:static<br/>on the Swarm manager"]

    classDef trig fill:#334155,stroke:#cbd5e1,color:#ffffff
    classDef ci fill:#15803d,stroke:#86efac,color:#ffffff
    classDef rel fill:#1d4ed8,stroke:#93c5fd,color:#ffffff
    classDef img fill:#c2410c,stroke:#fdba74,color:#ffffff
    classDef later fill:#6b7280,stroke:#d1d5db,color:#ffffff,stroke-dasharray: 5 5
    class PR,Tag trig
    class CI,Setup1,Check1 ci
    class REL,Setup2,Check2,GR rel
    class DB,DV,Login,DP img
    class Deploy later
```

The release runs inside this repo for now, with the same steps and permissions (`contents: write`, `packages: write`) as `com-udawg-tpl-fastify`. It needs no stored secret: `GITHUB_TOKEN` logs in to `ghcr.io` and creates the Release. When `com-udawg-infra` ships `reusable-release.yml` (INFRA-05), `release.yml` moves to it with `kind: assets`, as `manuals/TEMPLATES.md` §2 describes. That workflow also deploys over Tailscale with `npm run deploy:static`, which needs the `TAILSCALE_AUTHKEY` secret.

## 🐳 9. The Assets Image

The `Dockerfile` has two stages. The build stage installs with `npm clean-install --ignore-scripts` (the `prepare` hook needs `.devenv` and git, which that layer does not have) and runs `npm run build`. The final stage is `FROM scratch` and holds only `/out`, so it has no shell, no Node, and nothing to run.

```mermaid
flowchart LR
    subgraph Build["🏗️ build stage: node:26-alpine"]
        P["COPY package.json<br/>package-lock.json"] --> I["npm clean-install<br/>--ignore-scripts"]
        I --> C["COPY . ."] --> A["ARG NEXT_PUBLIC_ANALYTICS"] --> NB["npm run build"]
    end
    subgraph Assets["📦 assets stage: FROM scratch"]
        O["/out<br/>index.html, 404.html,<br/>_next/, analytics/"]
    end
    NB -->|"COPY --from=build /app/out /out"| O
    O --> Vol["🌐 read-only NGINX volume<br/>com-udawg-edge-vps-1"]

    classDef build fill:#0f766e,stroke:#5eead4,color:#ffffff
    classDef assets fill:#b45309,stroke:#fcd34d,color:#ffffff
    classDef edge fill:#14532d,stroke:#86efac,color:#ffffff
    class P,I,C,A,NB build
    class O assets
    class Vol edge
```

`npm run docker:assets:build` then `npm run docker:assets:verify` build and check the same image locally in Docker Desktop. Verify prints whether the tracker tag is in `index.html`.

## 📁 10. Layout

```mermaid
flowchart TD
    Root["📁 com-udawg-tpl-nextjs"] --> App["src/app"]
    Root --> Lib["src/lib"]
    Root --> Tests["tests/unit"]
    Root --> Dev[".devenv"]
    App --> L["layout.tsx · page.tsx"]
    App --> AS["analytics-script.tsx"]
    App --> AP["analytics/page.tsx (admin)"]
    Lib --> Am["amount.ts"]
    Lib --> Api["api.ts · api-error.ts"]
    Dev --> DN["deps/nextjs: dev, build, start, typegen, info"]
    Dev --> TD["tools/docker/assets: build, verify, push"]
    Dev --> TG["tools/gh/repo, tools/git/develop, tools/gh/project"]

    classDef root fill:#1e293b,stroke:#94a3b8,color:#ffffff
    classDef app fill:#1d4ed8,stroke:#93c5fd,color:#ffffff
    classDef lib fill:#a16207,stroke:#fde047,color:#ffffff
    classDef test fill:#15803d,stroke:#86efac,color:#ffffff
    classDef dev fill:#7e22ce,stroke:#d8b4fe,color:#ffffff
    class Root root
    class App,L,AS,AP app
    class Lib,Am,Api lib
    class Tests test
    class Dev,DN,TD,TG dev
```

```text
src/
├── app/
│   ├── layout.tsx            # root shell, imports globals.css, mounts AnalyticsScript
│   ├── page.tsx              # placeholder home page
│   ├── not-found.tsx         # 404 page, exported as out/404.html
│   ├── globals.css           # system fonts, light and dark
│   ├── icon.svg              # app icon (favicon), replaced per app
│   ├── analytics-script.tsx  # cookieless tracker, NEXT_PUBLIC_ANALYTICS=1 only
│   └── analytics/page.tsx    # admin only: globe.gl + wss://admin.udawg.com/analytics/ws
└── lib/
    ├── amount.ts             # bigint parse and format for sun and UDAWG base units
    ├── api.ts                # apiFetch with credentials: "include"
    └── api-error.ts          # ApiError for non-2xx answers
public/                       # static files served from the site root
tests/unit/                   # vitest for src/lib
next.config.ts                # output: "export", unoptimized images, trailing slashes
Dockerfile                    # build stage, then FROM scratch with /out
.github/workflows/            # ci.yml (npm run check), release.yml (assets image + Release)
```
