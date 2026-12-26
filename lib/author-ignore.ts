"use client";

export const AUTHOR_IGNORE_COOKIE_NAME = "jaral_author_ignore";
export const AUTHOR_IGNORE_STORAGE_KEY = "jaral_analytics_ignore";
const AUTHOR_IGNORE_EVENT = "jaral:author-ignore-change";

const PRIVATE_PREFIXES = ["/admin", "/en/admin", "/cliente", "/en/cliente", "/api"];

function hasCookieFlag(): boolean {
  if (typeof document === "undefined") return false;
  return new RegExp(`(?:^|;\\s*)${AUTHOR_IGNORE_COOKIE_NAME}=1(?:;|$)`).test(document.cookie);
}

function hasStorageFlag(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(AUTHOR_IGNORE_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function dispatchAuthorIgnoreChange(): void {
  if (typeof window === "undefined") return;
  try {
    window.dispatchEvent(new Event(AUTHOR_IGNORE_EVENT));
  } catch {
    // Entornos restringidos
  }
}

export function isAuthorDeviceIgnored(): boolean {
  return hasCookieFlag() || hasStorageFlag();
}

export function setAuthorDeviceIgnored(enabled: boolean): void {
  if (typeof window === "undefined" || typeof document === "undefined") return;

  const isHttps = window.location.protocol === "https:";
  const cookieAttrs = `; path=/; SameSite=Lax${isHttps ? "; Secure" : ""}`;

  if (enabled) {
    document.cookie = `${AUTHOR_IGNORE_COOKIE_NAME}=1; max-age=31536000${cookieAttrs}`;
    try {
      window.localStorage.setItem(AUTHOR_IGNORE_STORAGE_KEY, "1");
    } catch {
      // Almacenamiento privado
    }
  } else {
    document.cookie = `${AUTHOR_IGNORE_COOKIE_NAME}=0; max-age=0${cookieAttrs}`;
    try {
      window.localStorage.removeItem(AUTHOR_IGNORE_STORAGE_KEY);
    } catch {
      // Almacenamiento privado
    }
  }

  dispatchAuthorIgnoreChange();
}

/**
 * Sincroniza la exclusión de dispositivo si la URL incluye `?jaral_ignore=1` (o `=0`)
 * y limpia el parámetro de la barra de direcciones para no ensuciar URLs compartibles.
 */
export function syncAuthorIgnoreFromUrl(): void {
  if (typeof window === "undefined") return;
  try {
    const url = new URL(window.location.href);
    const param = url.searchParams.get("jaral_ignore");
    if (param !== "1" && param !== "0") return;

    setAuthorDeviceIgnored(param === "1");
    url.searchParams.delete("jaral_ignore");
    const cleanUrl = `${url.pathname}${url.search}${url.hash}`;
    window.history.replaceState(window.history.state, "", cleanUrl);
  } catch {
    // Ignorar URLs malformadas
  }
}

export function isPrivateTelemetryPath(urlOrPath: string): boolean {
  let pathname = urlOrPath;
  try {
    if (/^https?:\/\//i.test(urlOrPath)) {
      pathname = new URL(urlOrPath).pathname;
    } else {
      pathname = urlOrPath.split("?")[0]?.split("#")[0] || "/";
    }
  } catch {
    return false;
  }
  const clean = pathname.toLowerCase();
  return PRIVATE_PREFIXES.some(
    (prefix) => clean === prefix || clean.startsWith(`${prefix}/`)
  );
}

export function subscribeAuthorIgnore(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e: StorageEvent) => {
    if (!e.key || e.key === AUTHOR_IGNORE_STORAGE_KEY) onChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(AUTHOR_IGNORE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(AUTHOR_IGNORE_EVENT, onChange);
  };
}

export function getAuthorIgnoreServerSnapshot(): boolean {
  return false;
}
