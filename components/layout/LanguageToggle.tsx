"use client";

import { usePathname } from "next/navigation";
import { setSiteLang, useLanguage } from "@/lib/i18n";
import { localizeHref } from "@/lib/i18n-helpers";

export default function LanguageToggle({
  surface = "light",
}: {
  surface?: "dark" | "light";
}) {
  const { lang } = useLanguage();
  const pathname = usePathname() || "/";
  const nextLang = lang === "es" ? "en" : "es";
  const targetHref = localizeHref(pathname, nextLang);
  const isDark = surface === "dark";

  return (
    <a
      href={targetHref}
      onClick={() => {
        setSiteLang(nextLang);
        try {
          document.cookie = `javier_lang_pref=${nextLang}; path=/; max-age=31536000; samesite=lax`;
        } catch {
          // Ignore cookie errors
        }
      }}
      hrefLang={nextLang === "en" ? "en-US" : "es-ES"}
      aria-label={
        lang === "es"
          ? "ES / EN — Switch website to English"
          : "ES / EN — Cambiar idioma a Español"
      }
      title={lang === "es" ? "Switch to English" : "Cambiar a Español"}
      className={`flex min-h-[42px] min-w-[42px] items-center justify-center gap-1 border px-2.5 sm:px-3 py-1.5 text-xs transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#8C5A3C] ${
        isDark
          ? "border-[#F4F0E8]/20 bg-[#1B1A17]/80 text-[#F4F0E8] hover:border-[#F4F0E8]/45"
          : "border-[#D5CDBA] bg-[#FAF7F2] text-[#161614] hover:border-[#161614]"
      }`}
    >
      <span
        className={
          lang === "es"
            ? isDark
              ? "text-[#F4F0E8] font-semibold"
              : "text-[#161614] font-semibold"
            : isDark
            ? "text-[#A69F93]"
            : "text-[#8A8378]"
        }
      >
        ES
      </span>
      <span className={isDark ? "text-white/30" : "text-[#CBC3B5]"}>/</span>
      <span
        className={
          lang === "en"
            ? isDark
              ? "text-[#F4F0E8] font-semibold"
              : "text-[#161614] font-semibold"
            : isDark
            ? "text-[#A69F93]"
            : "text-[#8A8378]"
        }
      >
        EN
      </span>
    </a>
  );
}
