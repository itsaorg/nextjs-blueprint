/** ==============================================================
 * 🧭 Not found
 * ---------------------------------------------------------------
 * The 404 page. The static export writes it to out/404.html,
 * which NGINX serves for any path that has no file.
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * Author: Astitv Singh <https://github.com/astitvsingh>
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import Link from "next/link";

export default function NotFound() {
  return (
    <main>
      <h1>Page not found</h1>
      <p>
        This page does not exist. <Link href="/">Go to the home page</Link>.
      </p>
    </main>
  );
}
