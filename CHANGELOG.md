# Changelog

## 0.4.0

### Minor Changes

- 2bba63d: I turned the template into the generic `@itsaorg/nextjs-blueprint`. It has itsaorg names and links, no UpDawg workspace rules in `.claude/`, and no project board settings. The API, auth and analytics URLs come from `NEXT_PUBLIC_*` variables with `localhost` defaults. It uses the uniform ts-blueprint issue forms, PR template and labels, with branch slugs of at most 50 characters. Images go to `ghcr.io/<owner>`. It now ships the ts-blueprint init CLI in `cli/`, so `npx @itsaorg/nextjs-blueprint my-site` scaffolds a private app, and the release workflow publishes the template to npm.
- 8028f66: ✨ I renamed the sample token helpers to neutral names: `TOKEN_DECIMALS` and `formatTokenBase()` replace `UDAWG_DECIMALS` and `formatUdawgBase()`, with the same behavior. Set `TOKEN_DECIMALS` to your token's decimals.

## 0.3.1

### Patch Changes

- d272312: I ignore the AGENTS.md that Next.js generates, so a repo made from this template keeps a clean tree after next dev or next build.

## 0.3.0

### Minor Changes

- 1d3905d: I rename the Next.js scripts to nextjs:dev, nextjs:build and nextjs:start, add nextjs:typegen, nextjs:info and the create-next-app names dev, build, start and lint, and add the create-next-app basics (public/, globals.css, an app icon and a 404 page). nextjs:start now serves the per-segment prefetch files. Every dependency is refreshed, and the shared npm:deps:outdated, npm:deps:update and npm:deps:remove scripts are added.

## 0.2.0

### Minor Changes

- 771bd00: I add gf:release:backmerge (PR main into develop, merge commit), gh:run:watch for tag and branch runs, and the gh:pr:checks, gh:pr:edit and gh:comment:create scripts, and the issue forms now add new issues to the Master Roadmap board.

## 0.1.0

### Minor Changes

- 4ec3839: I add gh:repo:bootstrap, git:develop:publish, docker:assets:build, and docker:assets:verify, and gf:*:publish now takes the PR title and assignees from the linked issue when the body has no # title.
- 4ec7d6b: I make the v* release self-contained (check, build, verify and push the assets image to ghcr.io, then the GitHub Release), add docker:assets:push, and rewrite the README with diagrams for every part of the template.
- 2bad9c8: I turn the blueprint into the Next.js static-export template for www, admin, and dapp: output: export, the TEMPLATES §7 layout and analytics files, the assets-only Dockerfile, apiFetch with credentials: include for the .udawg.com cookie, bigint amount formatting for sun and UDAWG base units, and next:build, next:dev, next:serve, and npm:deps:add scripts.
