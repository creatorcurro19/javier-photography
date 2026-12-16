"use client";

import { useEffect } from "react";
import Link from "@/components/ui/LocalizedLink";
import Container from "@/components/ui/Container";
import { AndalusianStarMark } from "@/components/ui/AndalusianMotif";
import { useLanguage } from "@/lib/i18n";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = useLanguage();

  useEffect(() => {
    console.error("[app:error]", error);
  }, [error]);

  return (
    <div className="flex min-h-[85vh] items-center justify-center bg-[#F4F0E8] pt-24 pb-20 text-[#161614]">
      <Container className="max-w-2xl text-center">
        <div className="inline-flex items-center gap-2.5 text-[#8C5A3C]">
          <AndalusianStarMark className="h-3.5 w-3.5" />
          <p className="text-xs font-medium">
            {t(
              "Interrupción temporal · Sala de exposición",
              "Temporary interruption · Exhibition gallery"
            )}
          </p>
        </div>

        <h1 className="mt-4 font-serif text-4xl font-normal text-[#161614] sm:text-5xl">
          {t("No se pudo cargar esta página", "Unable to load this frame")}
        </h1>

        <p className="mt-5 text-base font-light leading-relaxed text-[#5E5A51]">
          {t(
            "Ha ocurrido un problema momentáneo al cargar la vista. Puedes volver a intentarlo o regresar al catálogo principal de obras.",
            "A temporary issue occurred while loading this view. You can try again or return to the main archive."
          )}
        </p>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="bg-[#161614] px-7 py-3.5 text-xs font-medium text-[#FAF7F2] transition hover:bg-[#8C5A3C] cursor-pointer"
          >
            {t("Reintentar carga", "Retry")}
          </button>
          <Link
            href="/portfolio"
            className="border border-[#D5CDBA] bg-[#FAF7F2] px-7 py-3.5 text-xs font-medium text-[#161614] transition hover:border-[#161614]"
          >
            {t("Ir al archivo completo", "Go to full archive")}
          </Link>
        </div>
      </Container>
    </div>
  );
}
