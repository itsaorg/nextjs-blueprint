/** ==============================================================
 * 🌍 Admin analytics page
 * ---------------------------------------------------------------
 * Copied into com-udawg-admin only; www and dapp delete this folder.
 * Mounts globe.gl and plots the live points from
 * wss://admin.udawg.com/analytics/ws, which sits behind Zero Trust.
 * The report tables read GET /analytics/reports.
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * Author: Astitv Singh <https://github.com/astitvsingh>
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

"use client";

import { useEffect, useRef } from "react";

export default function AnalyticsPage() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let closed = false;
    let socket: WebSocket | undefined;
    // globe.gl (three.js) needs the browser, so it loads after mount and
    // never runs during the static export.
    void import("globe.gl").then(({ default: Globe }) => {
      if (closed) return;
      const globe = new Globe(element);
      globe.globeImageUrl("https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg");
      socket = new WebSocket("wss://admin.udawg.com/analytics/ws");
      socket.onmessage = (event: MessageEvent<string>) => {
        const points = JSON.parse(event.data) as { lat: number; lng: number }[];
        globe.pointsData(points);
      };
    });
    return () => {
      closed = true;
      socket?.close();
    };
  }, []);

  return <div ref={host} />;
}
