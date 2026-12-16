---
"@itsaorg/nextjs-blueprint": minor
---

A new app can be a static export or a Next.js server. The init CLI asks for the mode, or takes `--mode static|server` (default `static`), and writes it to `configs/nextjs-mode.json`. `next.config.ts`, `nextjs:build` and `nextjs:start` follow the mode, and the new `docker:app:build`, `docker:app:verify` and `docker:app:push` build the `assets` image (static) or the `server` image (a standalone Next.js server with a health check). CI builds both modes, and the release workflow builds the image for the app's mode. The vendored init CLI is refreshed from ts-blueprint so it can ask the question.
