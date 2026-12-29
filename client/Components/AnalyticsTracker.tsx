"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { trackPageVisit } from "@/lib/api";

const VISITOR_STORAGE_KEY = "xi_visitor_id";
const SESSION_STORAGE_KEY = "xi_session_id";

function generateId(prefix: string) {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function getOrCreateStorageId(storage: Storage, key: string, prefix: string): string {
  try {
    const existing = storage.getItem(key);
    if (existing) return existing;
    const next = generateId(prefix);
    storage.setItem(key, next);
    return next;
  } catch {
    return generateId(prefix);
  }
}

export default function AnalyticsTracker() {
  const pathname = usePathname();
  const lastTrackedRef = useRef<{ path: string; ts: number }>({ path: "", ts: 0 });

  useEffect(() => {
    if (!pathname) return;

    const now = Date.now();
    // Deduplicate rapid double-fires in React StrictMode
    if (
      lastTrackedRef.current.path === pathname &&
      now - lastTrackedRef.current.ts < 1500
    ) {
      return;
    }
    lastTrackedRef.current = { path: pathname, ts: now };

    const visitorId = getOrCreateStorageId(
      window.localStorage,
      VISITOR_STORAGE_KEY,
      "v"
    );
    const sessionId = getOrCreateStorageId(
      window.sessionStorage,
      SESSION_STORAGE_KEY,
      "s"
    );

    const timer = window.setTimeout(() => {
      trackPageVisit({
        path: pathname,
        pageTitle: typeof document !== "undefined" ? document.title : "",
        visitorId,
        sessionId,
        referrer: typeof document !== "undefined" ? document.referrer : "",
      });
    }, 150);

    return () => window.clearTimeout(timer);
  }, [pathname]);

  return null;
}
