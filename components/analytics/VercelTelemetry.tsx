"use client";

import { useEffect } from "react";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import {
  isAuthorDeviceIgnored,
  isPrivateTelemetryPath,
  syncAuthorIgnoreFromUrl,
} from "@/lib/author-ignore";

/**
 * Envuelve Vercel Web Analytics y Speed Insights filtrando:
 * - Dispositivos del autor (`jaral_author_ignore=1` / `?jaral_ignore=1` / `/admin`)
 * - Rutas privadas (`/admin`, `/cliente`, `/api`)
 */
export default function VercelTelemetry() {
  useEffect(() => {
    syncAuthorIgnoreFromUrl();
  }, []);

  const shouldDropUrl = (url: string): boolean => {
    syncAuthorIgnoreFromUrl();
    if (typeof window !== "undefined") {
      const host = window.location.hostname.toLowerCase();
      if (host.endsWith(".vercel.app")) return true;
    }
    return isAuthorDeviceIgnored() || isPrivateTelemetryPath(url);
  };

  return (
    <>
      <Analytics
        beforeSend={(event) => (shouldDropUrl(event.url) ? null : event)}
      />
      <SpeedInsights
        beforeSend={(event) => (shouldDropUrl(event.url) ? null : event)}
      />
    </>
  );
}
