#!/usr/bin/env node

/** ==============================================================
 * 🌐 Next.js start
 * ---------------------------------------------------------------
 * `next start` cannot serve `output: "export"`, so this serves the
 * built `out/` folder on http://localhost:3000 with a
 * small static file server, the same files NGINX serves in
 * production (`trailingSlash: true` maps /path/ to
 * /path/index.html). In server mode it runs the standalone server
 * from .next/standalone/ instead. Run `npm run nextjs:build` first.
 *
 * HOW TO RUN:
 *   npm run nextjs:start
 *   npm run nextjs:start -- --port 3001
 *   node .devenv/deps/nextjs/start.mjs
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * Author: Astitv Singh <https://github.com/astitvsingh>
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/**
 * npm script `nextjs:start` — preview the static export locally.
 *
 * @module nextjs-start
 */

import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { boxBanner, forwardedArgs, logError, logOk, repoRoot } from "../../lib/tool-lib.mjs";
import { nextjsMode } from "../../tools/nextjs/mode/lib.mjs";

const args = forwardedArgs();
const at = args.indexOf("--port");
const port = at === -1 ? 3000 : Number.parseInt(args[at + 1] ?? "", 10);
const root = path.join(repoRoot, "out");
const types = {
  ".css": "text/css",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".js": "text/javascript",
  ".json": "application/json",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".woff2": "font/woff2",
};

if (nextjsMode() === "server") {
  const server = path.join(repoRoot, ".next", "standalone", "server.js");
  if (!fs.existsSync(server)) {
    logError(".next/standalone/server.js is missing. Run npm run nextjs:build first.");
    process.exit(1);
  }
  boxBanner("▶️  nextjs:start (server)");
  logOk(`serving the standalone server on http://localhost:${port}`);
  const result = spawnSync(process.execPath, [server], {
    cwd: path.dirname(server),
    stdio: "inherit",
    env: { ...process.env, PORT: String(port), HOSTNAME: "127.0.0.1" },
  });
  process.exit(result.status ?? 1);
}

if (!fs.existsSync(path.join(root, "index.html"))) {
  logError("out/index.html is missing. Run npm run nextjs:build first.");
  process.exit(1);
}
if (!Number.isInteger(port) || port <= 0) {
  logError("--port needs a positive integer");
  process.exit(1);
}

/**
 * The export writes a page's prefetch payload as
 * `<page>/__next.<page>/__PAGE__.txt`, but the client asks for
 * `<page>/__next.<page>.__PAGE__.txt`. Maps the second to the first.
 *
 * @param {string} file - The requested file that does not exist.
 * @returns {string} The file the export wrote, or `file` unchanged.
 */
function prefetchFile(file) {
  const name = path.basename(file);
  if (!name.startsWith("__next.") || !name.endsWith(".__PAGE__.txt")) {
    return file;
  }
  return path.join(path.dirname(file), name.slice(0, -".__PAGE__.txt".length), "__PAGE__.txt");
}

boxBanner("▶️  nextjs:start");
http
  .createServer((req, res) => {
    const url = new URL(req.url ?? "/", "http://localhost");
    let file = path.normalize(path.join(root, decodeURIComponent(url.pathname)));
    if (!file.startsWith(root)) {
      res.writeHead(403).end();
      return;
    }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
      file = path.join(file, "index.html");
    }
    if (!fs.existsSync(file)) {
      file = prefetchFile(file);
    }
    if (!fs.existsSync(file)) {
      file = path.join(root, "404.html");
      res.statusCode = 404;
    }
    res.setHeader("Content-Type", types[path.extname(file)] ?? "application/octet-stream");
    fs.createReadStream(file).pipe(res);
  })
  .listen(port, () => logOk(`serving out/ on http://localhost:${port}`));
