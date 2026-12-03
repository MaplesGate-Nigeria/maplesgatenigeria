"use client";

// Built-in, cookieless page-view beacon (owner, 2026-12-03; see src/app/api/collect). Sends the path on every page,
// plus the external referrer and UTM tags on the first page of a visit. No cookies, no storage, no third party.
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

export function Analytics() {
  const pathname = usePathname();
  const last = useRef<string | null>(null);
  const first = useRef(true);

  useEffect(() => {
    if (!pathname || last.current === pathname) return; // dev Strict Mode runs effects twice
    last.current = pathname;
    const payload: { p: string; r?: string; u?: { s?: string; m?: string; c?: string } } = { p: pathname };
    if (first.current) {
      first.current = false;
      if (document.referrer) payload.r = document.referrer;
      const q = new URLSearchParams(window.location.search);
      const u = { s: q.get("utm_source") ?? undefined, m: q.get("utm_medium") ?? undefined, c: q.get("utm_campaign") ?? undefined };
      if (u.s || u.m || u.c) payload.u = u;
    }
    const data = JSON.stringify(payload);
    try {
      if (navigator.sendBeacon?.("/api/collect", new Blob([data], { type: "application/json" }))) return;
    } catch {
      // fall through to fetch
    }
    fetch("/api/collect", { method: "POST", body: data, keepalive: true, headers: { "content-type": "application/json" } }).catch(() => {});
  }, [pathname]);

  return null;
}
