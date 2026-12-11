# Changelog

## 0.2.0

### Minor Changes

- 771bd00: I add gf:release:backmerge (PR main into develop, merge commit), gh:run:watch for tag and branch runs, and the gh:pr:checks, gh:pr:edit and gh:comment:create scripts, and the issue forms now add new issues to the Master Roadmap board.

## 0.1.0

### Minor Changes

- 4ec3839: I add gh:repo:bootstrap, git:develop:publish, docker:assets:build, and docker:assets:verify, and gf:*:publish now takes the PR title and assignees from the linked issue when the body has no # title.
- 4ec7d6b: I make the v* release self-contained (check, build, verify and push the assets image to ghcr.io, then the GitHub Release), add docker:assets:push, and rewrite the README with diagrams for every part of the template.
- 2bad9c8: I turn the blueprint into the Next.js static-export template for www, admin, and dapp: output: export, the TEMPLATES §7 layout and analytics files, the assets-only Dockerfile, apiFetch with credentials: include for the .udawg.com cookie, bigint amount formatting for sun and UDAWG base units, and next:build, next:dev, next:serve, and npm:deps:add scripts.
