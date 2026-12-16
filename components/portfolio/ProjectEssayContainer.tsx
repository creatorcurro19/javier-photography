"use client";

import { useState, type ReactNode } from "react";
import { useLanguage } from "@/lib/i18n";

export default function ProjectEssayContainer({ children }: { children: ReactNode }) {
  const [darkRoomMode, setDarkRoomMode] = useState(false);
  const { t } = useLanguage();

  return (
    <article
      className={`min-h-screen pt-28 sm:pt-32 pb-28 transition-colors duration-500 ${
        darkRoomMode
          ? "bg-[#121210] text-[#F4F0E8] [&_*]:border-[#2C2A24] [&_h1]:text-[#FAF7F2] [&_h2]:text-[#FAF7F2] [&_h3]:text-[#FAF7F2] [&_p]:text-[#CFC9BE] [&_span]:text-[#B5AEA1] [&_a]:text-[#F4F0E8]"
          : "bg-[#F4F0E8] text-[#161614]"
      }`}
    >
      {/* Selector discreto de ambiente de lectura (Papel Museo por defecto / Sala Oscura) */}
      <div className="fixed bottom-6 left-6 z-40 print:hidden">
        <button
          type="button"
          onClick={() => setDarkRoomMode((prev) => !prev)}
          className={`flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium shadow-lg backdrop-blur-md transition cursor-pointer ${
            darkRoomMode
              ? "border-white/20 bg-[#1B1A17] text-[#F4F0E8]"
              : "border-[#DDD6C8] bg-[#FAF7F2]/95 text-[#161614] hover:border-[#161614]"
          }`}
          title={t(
            "Alternar entre lectura sobre Papel Museo y Sala Oscura",
            "Toggle reading mode between Museum Paper and Dark Room"
          )}
        >
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              darkRoomMode ? "bg-[#F4F0E8]" : "bg-[#121210]"
            }`}
          />
          <span>
            {darkRoomMode
              ? t("Papel museo", "Museum paper")
              : t("Sala oscura", "Dark room")}
          </span>
        </button>
      </div>

      {children}
    </article>
  );
}
