"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const ENDPOINT = "/api/metrics/impression";
const SESSION_KEY = "jaral_sid";
const LOCAL_IGNORE_KEY = "jaral_analytics_ignore";
const AUTHOR_COOKIE_PREFIX = "jaral_author_ignore=1";

const PAGEVIEW_DWELL_MS = 700;
const CARD_VISIBLE_THRESHOLD = 0.55;
const CARD_DWELL_MS = 650;
const FLUSH_INTERVAL_MS = 2500;
const MAX_BATCH_SIZE = 16;

interface PrintIntentEventDetail {
  slug?: string;
}

function getOrCreateSessionId(): string {
  try {
    const existing = window.sessionStorage.getItem(SESSION_KEY);
    if (existing && existing.length >= 8) {
      return existing;
    }
    const generated =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
    window.sessionStorage.setItem(SESSION_KEY, generated);
    return generated;
  } catch {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
  }
}

function shouldSkipPath(pathname: string): boolean {
  const clean = pathname.toLowerCase();
  return (
    clean === "/admin" ||
    clean.startsWith("/admin/") ||
    clean === "/en/admin" ||
    clean.startsWith("/en/admin/") ||
    clean === "/cliente" ||
    clean.startsWith("/cliente/") ||
    clean === "/en/cliente" ||
    clean.startsWith("/en/cliente/") ||
    clean.startsWith("/api/")
  );
}

function shouldSkipEnvironment(pathname: string): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return true;
  }
  if (shouldSkipPath(pathname)) {
    return true;
  }
  if (typeof navigator !== "undefined" && navigator.webdriver === true) {
    return true;
  }
  const hostname = window.location.hostname.toLowerCase();
  if (hostname.endsWith(".vercel.app")) {
    return true;
  }
  if (document.cookie.includes(AUTHOR_COOKIE_PREFIX)) {
    return true;
  }
  try {
    if (window.localStorage.getItem(LOCAL_IGNORE_KEY) === "1") {
      return true;
    }
  } catch {
    // Almacenamiento bloqueado en navegación privada; continuar sin fallar
  }
  return false;
}

function sendImpressionPayload(
  payload: Record<string, unknown>,
  preferBeacon: boolean
): void {
  const body = JSON.stringify(payload);
  if (
    preferBeacon &&
    typeof navigator !== "undefined" &&
    typeof navigator.sendBeacon === "function"
  ) {
    try {
      const blob = new Blob([body], { type: "text/plain;charset=UTF-8" });
      if (navigator.sendBeacon(ENDPOINT, blob)) {
        return;
      }
    } catch {
      // Fallback a fetch keepalive si sendBeacon lanza error
    }
  }

  try {
    void fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
      credentials: "same-origin",
    }).catch(() => {
      // La telemetría nunca debe interferir con la navegación
    });
  } catch {
    // Ignorar fallos de red silenciosamente
  }
}

/**
 * Rastreador ligero y honesto de páginas vistas e impresiones reales de obras.
 * Filtra bots conocidos, automatización WebDriver, despliegues preview,
 * sesiones del autor y vistas rápidas por debajo de los umbrales de visibilidad.
 */
export default function ImpressionTracker() {
  const pathname = usePathname() || "/";
  const firstPageviewSentRef = useRef(false);

  useEffect(() => {
    if (shouldSkipEnvironment(pathname)) {
      return;
    }

    const sessionId = getOrCreateSessionId();
    const currentPath = window.location.pathname || pathname;
    const sentPageRef = { sent: false };
    const sentCards = new Set<string>();
    const pendingSlugs = new Set<string>();
    const dwellTimers = new Map<string, number>();

    let pageviewTimer: number | null = null;
    let flushTimer: number | null = null;
    let disposed = false;

    const clearPageviewTimer = () => {
      if (pageviewTimer !== null) {
        window.clearTimeout(pageviewTimer);
        pageviewTimer = null;
      }
    };

    const clearFlushTimer = () => {
      if (flushTimer !== null) {
        window.clearTimeout(flushTimer);
        flushTimer = null;
      }
    };

    const clearAllDwellTimers = () => {
      for (const timerId of dwellTimers.values()) {
        window.clearTimeout(timerId);
      }
      dwellTimers.clear();
    };

    const flushPendingCards = (preferBeacon: boolean) => {
      clearFlushTimer();
      if (pendingSlugs.size === 0) return;

      const cardSlugs = Array.from(pendingSlugs);
      pendingSlugs.clear();

      sendImpressionPayload(
        {
          sessionId,
          pathname: currentPath,
          cardSlugs,
        },
        preferBeacon
      );
    };

    const scheduleFlush = () => {
      if (pendingSlugs.size >= MAX_BATCH_SIZE) {
        flushPendingCards(false);
        return;
      }
      if (flushTimer !== null) return;
      flushTimer = window.setTimeout(() => {
        flushPendingCards(false);
      }, FLUSH_INTERVAL_MS);
    };

    const schedulePageview = () => {
      if (
        disposed ||
        sentPageRef.sent ||
        pageviewTimer !== null ||
        document.visibilityState !== "visible"
      ) {
        return;
      }
      pageviewTimer = window.setTimeout(() => {
        pageviewTimer = null;
        if (disposed || sentPageRef.sent || document.visibilityState !== "visible") {
          return;
        }
        sentPageRef.sent = true;
        const referrer = firstPageviewSentRef.current
          ? ""
          : document.referrer || "";
        firstPageviewSentRef.current = true;

        sendImpressionPayload(
          {
            sessionId,
            pathname: currentPath,
            referrer,
            pageView: true,
          },
          false
        );
      }, PAGEVIEW_DWELL_MS);
    };

    const startCardTimer = (slug: string) => {
      if (
        disposed ||
        !slug ||
        sentCards.has(slug) ||
        pendingSlugs.has(slug) ||
        dwellTimers.has(slug) ||
        document.visibilityState !== "visible"
      ) {
        return;
      }
      const timerId = window.setTimeout(() => {
        dwellTimers.delete(slug);
        if (disposed || sentCards.has(slug) || document.visibilityState !== "visible") {
          return;
        }
        sentCards.add(slug);
        pendingSlugs.add(slug);
        scheduleFlush();
      }, CARD_DWELL_MS);
      dwellTimers.set(slug, timerId);
    };

    const cancelCardTimer = (slug: string) => {
      const timerId = dwellTimers.get(slug);
      if (timerId !== undefined) {
        window.clearTimeout(timerId);
        dwellTimers.delete(slug);
      }
    };

    const observer =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              if (disposed) return;
              for (const entry of entries) {
                const slug = (entry.target as HTMLElement).getAttribute(
                  "data-track-photo"
                );
                if (!slug) continue;
                if (
                  entry.isIntersecting &&
                  entry.intersectionRatio >= CARD_VISIBLE_THRESHOLD
                ) {
                  startCardTimer(slug);
                } else {
                  cancelCardTimer(slug);
                }
              }
            },
            { threshold: [CARD_VISIBLE_THRESHOLD] }
          )
        : null;

    const observedElements = new WeakSet<Element>();

    const observeTargets = () => {
      if (!observer) return;
      const nodes = document.querySelectorAll("[data-track-photo]");
      for (const el of nodes) {
        if (!observedElements.has(el)) {
          observedElements.add(el);
          observer.observe(el);
        }
      }
    };

    const mutationObserver =
      typeof MutationObserver !== "undefined" && observer
        ? new MutationObserver((mutations) => {
            if (disposed) return;
            for (const mutation of mutations) {
              if (
                mutation.type === "attributes" &&
                mutation.attributeName === "data-track-photo" &&
                mutation.target instanceof Element
              ) {
                const targetEl = mutation.target;
                observer.unobserve(targetEl);
                const nextSlug = targetEl.getAttribute("data-track-photo");
                if (nextSlug) {
                  observedElements.add(targetEl);
                  observer.observe(targetEl);
                }
              } else if (mutation.type === "childList" && mutation.addedNodes.length > 0) {
                observeTargets();
              }
            }
          })
        : null;

    schedulePageview();
    observeTargets();
    if (mutationObserver && document.body) {
      mutationObserver.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["data-track-photo"],
      });
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        schedulePageview();
        if (observer) {
          const nodes = document.querySelectorAll("[data-track-photo]");
          for (const el of nodes) {
            observer.unobserve(el);
            observer.observe(el);
          }
        }
      } else {
        clearPageviewTimer();
        clearAllDwellTimers();
        flushPendingCards(true);
      }
    };

    const handlePageHide = () => {
      clearPageviewTimer();
      clearAllDwellTimers();
      flushPendingCards(true);
    };

    const handlePrintIntent = (event: Event) => {
      if (disposed || shouldSkipEnvironment(currentPath)) return;
      const customEvent = event as CustomEvent<PrintIntentEventDetail>;
      const slug = customEvent.detail?.slug;
      if (!slug || typeof slug !== "string") return;

      const cardSlugs = Array.from(pendingSlugs);
      pendingSlugs.clear();
      clearFlushTimer();

      sendImpressionPayload(
        {
          sessionId,
          pathname: currentPath,
          printIntentSlug: slug,
          ...(cardSlugs.length > 0 ? { cardSlugs } : {}),
        },
        false
      );
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("pagehide", handlePageHide);
    window.addEventListener("jaral:print-intent", handlePrintIntent);

    return () => {
      disposed = true;
      clearPageviewTimer();
      clearAllDwellTimers();
      flushPendingCards(true);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("pagehide", handlePageHide);
      window.removeEventListener("jaral:print-intent", handlePrintIntent);
      observer?.disconnect();
      mutationObserver?.disconnect();
    };
  }, [pathname]);

  return null;
}
