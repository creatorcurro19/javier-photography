"use client";

import { useLanguage } from "@/lib/i18n";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { lang, t } = useLanguage();

  return (
    <html lang={lang}>
      <body className="flex min-h-screen items-center justify-center bg-[#F4F0E8] px-6 text-[#161614] antialiased">
        <div className="max-w-lg text-center">
          <p className="text-xs font-medium text-[#8C5A3C]">
            {t("JARAL · Javier Espinosa", "JARAL · Javier Espinosa")}
          </p>
          <h1 className="mt-3 font-serif text-3xl font-normal text-[#161614] sm:text-4xl">
            {t("Interrupción momentánea en la galería", "Temporary interruption in the gallery")}
          </h1>
          <p className="mt-4 text-sm font-light leading-relaxed text-[#5E5A51]">
            {t(
              "Por favor, recarga la vista para continuar explorando el catálogo.",
              "Please reload the view to continue browsing the catalog."
            )}
          </p>
          <div className="mt-8">
            <button
              type="button"
              onClick={() => reset()}
              className="bg-[#161614] px-7 py-3 text-xs font-medium text-[#FAF7F2] transition hover:bg-[#8C5A3C] cursor-pointer"
            >
              {t("Recargar galería", "Reload gallery")}
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
