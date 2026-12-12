---
"com-udawg-tpl-nextjs": minor
---

I rename the Next.js scripts to nextjs:dev, nextjs:build and nextjs:start, add nextjs:typegen, nextjs:info and the create-next-app names dev, build, start and lint, and add the create-next-app basics (public/, globals.css, an app icon and a 404 page). nextjs:start now serves the per-segment prefetch files. Every dependency is refreshed, and the shared npm:deps:outdated, npm:deps:update and npm:deps:remove scripts are added.
