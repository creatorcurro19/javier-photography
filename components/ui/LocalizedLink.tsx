"use client";

import NextLink from "next/link";
import type { ComponentProps } from "react";
import { useLanguage } from "@/lib/i18n";

export default function LocalizedLink({
  href,
  rel,
  ...props
}: ComponentProps<typeof NextLink>) {
  const { href: localize } = useLanguage();
  const resolvedHref = typeof href === "string" ? localize(href) : href;
  const resolvedRel = (() => {
    const isInternalNonCanonical =
      typeof resolvedHref === "string" &&
      resolvedHref.startsWith("/") &&
      !resolvedHref.startsWith("//") &&
      (resolvedHref.includes("?") ||
        /^\/(?:en\/)?cliente(?:$|[/?#])/.test(resolvedHref));
    if (!isInternalNonCanonical) return rel;
    if (!rel) return "nofollow";
    return /\bnofollow\b/i.test(rel) ? rel : `${rel} nofollow`;
  })();
  return <NextLink href={resolvedHref} rel={resolvedRel} {...props} />;
}
