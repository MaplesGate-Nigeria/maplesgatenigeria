"use client";

// Cloudflare Turnstile widget for the public forms. Rendered explicitly into the form, where it adds the hidden
// `cf-turnstile-response` input the server action verifies (src/lib/turnstile.ts). "interaction-only": most visitors
// never see it; it shows a check box only when Cloudflare wants one. Tokens are single-use, so the form remounts this
// component (new `key`) after each attempt.
// Development uses Cloudflare's always-pass test site key (matching the test secret on the server).
import { useEffect, useRef } from "react";

const TEST_SITE_KEY = "1x00000000000000000000AA";
const SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

type TurnstileApi = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  remove: (id: string) => void;
};
declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let loading: Promise<void> | null = null;
function loadScript() {
  if (window.turnstile) return Promise.resolve();
  loading ??= new Promise<void>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = SRC;
    s.async = true;
    s.defer = true;
    s.onload = () => resolve();
    s.onerror = () => {
      loading = null;
      reject(new Error("turnstile"));
    };
    document.head.appendChild(s);
  });
  return loading;
}

export function Turnstile({ action, className = "" }: { action: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const siteKey = process.env.NODE_ENV === "development" ? TEST_SITE_KEY : process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  useEffect(() => {
    if (!siteKey) return;
    let id: string | null = null;
    let cancelled = false;
    loadScript()
      .then(() => {
        if (cancelled || !ref.current || !window.turnstile) return;
        id = window.turnstile.render(ref.current, { sitekey: siteKey, action, appearance: "interaction-only", theme: "light", size: "flexible" });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      if (id && window.turnstile) window.turnstile.remove(id);
    };
  }, [siteKey, action]);

  return <div ref={ref} className={className} />;
}
