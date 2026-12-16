<!--
 Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 SPDX-License-Identifier: Apache-2.0
-->

# 🖼️ Next.js Static Site Blueprint (`@itsaorg/nextjs-blueprint`)

A GitHub template and an `npx` init CLI for a static Next.js front end. It is derived from [`itsaorg/ts-blueprint`](https://github.com/itsaorg/ts-blueprint) and keeps its `.devenv`, Husky, Changesets, Git Flow scripts, and `npm run check`.

Each app is a Next.js 16 static export (`output: "export"`). `next build` writes a plain `out/` folder with no server code and no API routes. A `v*` tag ships that folder as an assets-only image (`FROM scratch` with `/out`), which a web server such as NGINX serves from a read-only volume.

---

## 📑 Table of Contents

- [🖼️ Next.js Static Site Blueprint (`@itsaorg/nextjs-blueprint`)](#️-nextjs-static-site-blueprint-itsaorgnextjs-blueprint)
  - [📑 Table of Contents](#-table-of-contents)
  - [⚡ 0. Quick Start With the Init CLI](#-0-quick-start-with-the-init-cli)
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

## ⚡ 0. Quick Start With the Init CLI

```bash
npx @itsaorg/nextjs-blueprint my-site
```

The CLI asks for the name, description, author and GitHub repository, then downloads this template at the tag that matches the CLI's version. It copies the files, sets the identity in `package.json`, `NOTICE` and `CITATION.cff`, starts a git repository on `develop`, and runs `npm run setup`. An app made from it is private: its `package.json` gets `"private": true`, and its release is an assets image, not an npm package.

Running it again in the same folder is safe. Files that already match are left alone, files you changed are kept, and `--force` overwrites them. `--yes` takes the defaults, `--dry-run` writes nothing, and `--no-git` or `--no-install` skip those steps.

```mermaid
flowchart LR
    A["🧑 npx @itsaorg/nextjs-blueprint my-site"] --> B["❓ name · description · author · repo"]
    B --> C["⬇️ clone v&lt;version&gt;"] --> D["📄 copy files · set identity"]
    D --> E["🌿 git init · develop"] --> F["🧰 npm run setup"] --> G["✅ npm run check"]
```

The CLI in `cli/` is compiled from `ts-blueprint`'s `src/cli` with `npm run cli:export` there. It is not edited in this repository.

## 🗺️ 1. Where the Template Sits

The template produces static files only. Everything dynamic comes from the browser talking to your auth service, your API, a wallet such as TronLink, and an optional analytics endpoint.

```mermaid
flowchart LR
    subgraph Repo["📦 nextjs-blueprint"]
        Src["src/app + src/lib"] --> Build["npm run nextjs:build"]
        Build --> Out["out/ (HTML, JS, CSS)"]
    end
    Out --> Image["🐳 assets image<br/>FROM scratch /out"]
    Image --> GHCR["ghcr.io/&lt;owner&gt;"]
    GHCR --> Edge["🌐 web server<br/>NGINX read-only volume"]
    Edge --> Browser["🧑 Browser"]
    Browser -->|"cookie, credentials: include"| Auth["🔐 auth service"]
    Browser -->|"cookie, credentials: include"| API["⚙️ API service"]
    Browser -->|"sign unsigned tx"| TronLink["👛 TronLink"]
    Browser -->|"cookieless hit (public sites)"| Analytics["📈 /analytics"]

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

The init CLI (§0) is the quickest way. Each app is a copy of this template that keeps or removes a few parts: an admin app keeps the analytics globe and builds without the tracker, and a public site removes the globe and builds with the tracker.

```mermaid
flowchart TD
    T["🖼️ nextjs-blueprint"] -->|"npx @itsaorg/nextjs-blueprint my-site"| W["🏠 public site"]
    T -->|"npx @itsaorg/nextjs-blueprint my-admin"| A["🛠️ admin app"]
    W --> W1["delete src/app/analytics/<br/>NEXT_PUBLIC_ANALYTICS=1"]
    A --> A1["keep src/app/analytics/ (globe.gl)<br/>tracker unset"]

    classDef tpl fill:#1e3a8a,stroke:#93c5fd,color:#ffffff
    classDef www fill:#065f46,stroke:#6ee7b7,color:#ffffff
    classDef admin fill:#9a3412,stroke:#fdba74,color:#ffffff
    class T tpl
    class W,W1 www
    class A,A1 admin
```

1. Run the CLI, or `npm run gh:repo:bootstrap -- <name> --owner <org>` from a clone of this template. Bootstrap creates the private repository from this template and allows merge commits only. `--dry-run` prints the commands first.
2. Clone the new repository, run `npm run setup`, then `npm run git:develop:publish` once so `origin/develop` exists for `gf:feature:start`.
3. Without the CLI, set the name, description, and URLs in `package.json`, `NOTICE`, and `.github/CITATION.cff`, set `"private": true`, and remove `bin`, `publishConfig`, `blueprint` and `cli/`.
4. A public site deletes `src/app/analytics/`, drops `"analytics"` from `REQUIRED_OUT_PATHS` in `.devenv/tools/docker/assets/lib.mjs`, and builds its release image with `docker:assets:build -- --analytics`. An admin app keeps all three.
5. Run `npm run gh:pr:dependabot -- list` and merge what Dependabot opened.

## 🔒 3. Session Cookie and API Calls

Your auth service sets the session cookie on the parent domain after it checks a wallet signature. The cookie is `HttpOnly; Secure; SameSite=Lax`, so the app never sees or stores a token. Every call goes through `apiFetch` in `src/lib/api.ts`, which always sends `credentials: "include"`, even when the caller passes something else. A non-2xx answer throws `ApiError`, and a `401` means the user signs in again.

```mermaid
sequenceDiagram
    autonumber
    participant App as 🖼️ Static app
    participant TL as 👛 Wallet (TronLink)
    participant Auth as 🔐 Auth service
    participant API as ⚙️ API service

    App->>Auth: apiFetch("/v1/auth/tron/nonce", ..., AUTH_URL)
    Auth-->>App: Message to sign
    App->>TL: Ask the user to sign
    TL-->>App: Signature
    App->>Auth: apiFetch("/v1/auth/tron/verify", ..., AUTH_URL)
    Auth-->>App: Set-Cookie session (parent domain, HttpOnly, Secure)
    Note over App: No token in JS or localStorage
    App->>API: apiFetch("/v1/me") with the cookie
    alt Session valid
        API-->>App: 200 JSON (amounts as decimal strings)
    else Missing or expired
        API-->>App: 401 → ApiError → sign in again
    end
```

`NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_AUTH_URL` change the defaults `http://localhost:4001` and `http://localhost:4000` at build time. Wallet actions are unsigned transactions that the wallet signs. The app holds no key and signs nothing.

## 💰 4. Amounts as `bigint`

Token balances in base units easily pass `Number.MAX_SAFE_INTEGER`. A 6-decimal token with a large supply can reach about 2.4 × 10²⁶ base units. Amounts arrive as decimal strings and never pass through a JavaScript `number`. TRX (sun) and token base units have separate formatters, so they are never mixed.

```mermaid
flowchart LR
    JSON["📨 API / contracts<br/>&quot;240000000000000000000000000&quot;"] --> Parse["parseBaseUnits()<br/>whole digits only"]
    Parse --> Big["🔢 bigint"]
    Big --> Sun["formatSun()<br/>TRX, 6 decimals"]
    Big --> Token["formatTokenBase()<br/>sample token, 6 decimals"]
    Sun --> UI1["123.456789"]
    Token --> UI2["240,000,000,000,000,000,000"]
    Parse -.->|"1.5, 1e6, 0x10, empty"| Err["❌ RangeError"]

    classDef io fill:#334155,stroke:#cbd5e1,color:#ffffff
    classDef fn fill:#1d4ed8,stroke:#93c5fd,color:#ffffff
    classDef big fill:#a16207,stroke:#fde047,color:#ffffff
    classDef bad fill:#b91c1c,stroke:#fca5a5,color:#ffffff
    class JSON,UI1,UI2 io
    class Parse,Sun,Token fn
    class Big big
    class Err bad
```

`formatBaseUnits(raw, decimals, maxFraction)` groups the whole part with commas, trims trailing zeros, and cuts extra fraction digits instead of rounding up.

## 📈 5. Analytics

`src/app/analytics-script.tsx` adds `<script src="<NEXT_PUBLIC_ANALYTICS_ORIGIN>/analytics/script.js" defer>` only when the build sets `NEXT_PUBLIC_ANALYTICS=1`. The origin defaults to `http://localhost:4003`. The value is inlined at build time, so each export either has the tag or does not. Use a tracker that sets no cookie and stores no client address.

```mermaid
sequenceDiagram
    autonumber
    participant B as 🧑 Browser on a public site
    participant N as 🌐 Web server (NGINX)
    participant S as 📈 Analytics service
    participant Adm as 🛠️ Admin app /analytics/

    B->>N: GET /analytics/script.js
    N->>S: proxy
    B->>N: POST /analytics/collect (no cookie)
    N->>S: proxy → city lookup, address dropped
    S-->>Adm: NEXT_PUBLIC_ANALYTICS_WS_URL (behind an access gateway)
    Note over Adm: globe.gl plots { lat, lng } points
```

The admin page loads `globe.gl` with a dynamic import after mount, because three.js needs the browser and cannot run while the static pages are generated. It reads live points from `NEXT_PUBLIC_ANALYTICS_WS_URL` (default `ws://localhost:4003/analytics/ws`).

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
| `npm run gh:repo:bootstrap -- <name>`      | Creates `<owner>/<name>` (`--owner`) from this template, merge commits only (`--template`).          |
| `npm run git:develop:publish`              | First push of `develop` to `origin` on a new repo. Skips when it already exists.                     |
| `npm run gh:project:status -- <n> <col>`   | Moves issue `<n>` to a column on the `githubProject` board. `gf:*:start` does this by itself.        |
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
    Check2 --> NPM["npm run npm:release<br/>(template only)"] --> DB["npm run docker:assets:build<br/>--tag ghcr.io/&lt;owner&gt;/&lt;repo&gt;:&lt;tag&gt;"]
    DB --> DV["npm run docker:assets:verify"]
    DV --> Login["docker/login-action<br/>ghcr.io + GITHUB_TOKEN"]
    Login --> DP["npm run docker:assets:push --latest"]
    DP --> GR["📢 GitHub Release<br/>generated notes"]
    DP -.->|"separate step"| Deploy["copy /out to the<br/>web server volume"]

    classDef trig fill:#334155,stroke:#cbd5e1,color:#ffffff
    classDef ci fill:#15803d,stroke:#86efac,color:#ffffff
    classDef rel fill:#1d4ed8,stroke:#93c5fd,color:#ffffff
    classDef img fill:#c2410c,stroke:#fdba74,color:#ffffff
    classDef later fill:#6b7280,stroke:#d1d5db,color:#ffffff,stroke-dasharray: 5 5
    class PR,Tag trig
    class CI,Setup1,Check1 ci
    class REL,Setup2,Check2,GR,NPM rel
    class DB,DV,Login,DP img
    class Deploy later
```

The release needs no stored secret for the image: `GITHUB_TOKEN` logs in to `ghcr.io` and creates the Release. This template repository also publishes `@itsaorg/nextjs-blueprint` (the init CLI) to npm in the same run, through npm trusted publishing (`id-token: write`, `npm run npm:trust`). That step runs only when `cli/main.js` exists, so an app made from the template skips it.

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
    O --> Vol["🌐 read-only NGINX volume<br/>on the web server"]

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
    Root["📁 nextjs-blueprint"] --> App["src/app"]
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
cli/                          # the init CLI, exported from ts-blueprint (do not edit)
src/
├── app/
│   ├── layout.tsx            # root shell, imports globals.css, mounts AnalyticsScript
│   ├── page.tsx              # placeholder home page
│   ├── not-found.tsx         # 404 page, exported as out/404.html
│   ├── globals.css           # system fonts, light and dark
│   ├── icon.svg              # app icon (favicon), replaced per app
│   ├── analytics-script.tsx  # cookieless tracker, NEXT_PUBLIC_ANALYTICS=1 only
│   └── analytics/page.tsx    # admin only: globe.gl + NEXT_PUBLIC_ANALYTICS_WS_URL
└── lib/
    ├── amount.ts             # bigint parse and format for sun and token base units
    ├── api.ts                # apiFetch with credentials: "include"
    └── api-error.ts          # ApiError for non-2xx answers
public/                       # static files served from the site root
tests/unit/                   # vitest for src/lib
next.config.ts                # output: "export", unoptimized images, trailing slashes
Dockerfile                    # build stage, then FROM scratch with /out
.github/workflows/            # ci.yml (npm run check), release.yml (assets image + Release)
```
