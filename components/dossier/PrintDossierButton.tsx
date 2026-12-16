"use client";

import { useLanguage } from "@/lib/i18n";

export default function PrintDossierButton() {
  const { t } = useLanguage();

  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex items-center gap-2.5 bg-[#161614] px-6 py-3 text-sm font-medium text-[#FAF7F2] transition hover:bg-[#8C5A3C] print:hidden cursor-pointer"
    >
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.6}
          d="M12 16v-8m0 8l-3-3m3 3l3-3M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2"
        />
      </svg>
      <span>{t("Descargar Dossier en PDF (A4)", "Download Dossier PDF (A4)")}</span>
    </button>
  );
}
