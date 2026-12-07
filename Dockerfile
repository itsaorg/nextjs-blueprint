# =============================================================================
# 🐳 Dockerfile — static export and assets-only image
# =============================================================================
# 📌 Purpose: build the Next.js static export, then ship only out/ in a
#    FROM scratch image. release.yml builds `--target assets` (kind: assets),
#    and `npm run deploy:static` in com-udawg-infra copies /out into the
#    app's read-only NGINX volume on com-udawg-edge-vps-1.
# Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
# SPDX-License-Identifier: Apache-2.0
# =============================================================================

FROM node:26-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
# 🚫 --ignore-scripts: prepare (Husky, git and gh setup) needs .devenv and a
#    git checkout, neither of which exists at this layer or matters in an image.
RUN npm clean-install --ignore-scripts
COPY . .
RUN npm run build

FROM scratch AS assets
COPY --from=build /app/out /out
