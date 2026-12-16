# =============================================================================
# 🐳 Dockerfile — static assets image or Next.js server image
# =============================================================================
# 📌 Purpose: build the app in its mode (configs/nextjs-mode.json, or the
#    NEXTJS_MODE build arg), then ship one of two targets:
#    - assets (static mode): only out/ in a FROM scratch image, which a web
#      server such as NGINX serves from a read-only volume.
#    - server (server mode): the standalone Next.js server on node:26-alpine,
#      as the node user, with a health check.
#    `npm run docker:app:build` picks the target for the app's mode.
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
# 📈 NEXT_PUBLIC_ANALYTICS: 1 builds the analytics tag in; empty leaves it out.
ARG NEXT_PUBLIC_ANALYTICS=""
ENV NEXT_PUBLIC_ANALYTICS=$NEXT_PUBLIC_ANALYTICS
# 🎚️ NEXTJS_MODE: empty takes configs/nextjs-mode.json.
ARG NEXTJS_MODE=""
ENV NEXTJS_MODE=$NEXTJS_MODE
RUN npm run build

FROM node:26-alpine AS server
WORKDIR /app
ENV NODE_ENV=production PORT=3000 HOSTNAME=0.0.0.0
COPY --from=build --chown=node:node /app/.next/standalone ./
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:3000/ || exit 1
CMD ["node", "server.js"]

FROM scratch AS assets
COPY --from=build /app/out /out
