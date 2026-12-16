import JaralEmblem from "@/components/ui/JaralEmblem";

interface AndalusianStarMarkProps {
  className?: string;
}

/**
 * Marca discreta de JARAL (Corola de Jara de 5 pétalos) para encabezados y divisores.
 * Reemplaza los antiguos ornamentos nazaríes recargados manteniendo los exports estables.
 */
export function AndalusianStarMark({
  className = "h-3.5 w-3.5 text-[#8C5A3C]",
}: AndalusianStarMarkProps) {
  return <JaralEmblem label="" className={`shrink-0 ${className}`} />;
}

export function AndalusianMicroCenefa({
  className = "border-[#DDD6C8]",
}: {
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`h-px w-full border-t border-current opacity-20 ${className}`}
    />
  );
}

interface AndalusianCenefaProps {
  className?: string;
  fadeEdges?: boolean;
  variant?: "estrella" | "sebka";
}

export function AndalusianCenefa({ className = "" }: AndalusianCenefaProps) {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center gap-3 select-none opacity-65 ${className}`}
    >
      <span className="h-px flex-1 bg-current/25" />
      <JaralEmblem label="" className="h-3 w-3 text-[#8C5A3C]" />
      <span className="h-px flex-1 bg-current/25" />
    </div>
  );
}

export function AndalusianVerticalCenefa(props: { className?: string }) {
  void props;
  return null;
}

export function AndalusianBackgroundPattern(props: {
  variant?: "laceria" | "sebka";
  className?: string;
  mask?: "none" | "top" | "edges";
}) {
  void props;
  return null;
}

export function AndalusianCollectionBackdrop(props: {
  variant?: "laceria" | "sebka";
}) {
  void props;
  return null;
}

export const AndalusianPageBackdrop = AndalusianCollectionBackdrop;

export function AndalusianCornerOrnaments(props: { className?: string }) {
  void props;
  return null;
}

interface AndalusianDividerProps {
  className?: string;
}

export function AndalusianDivider({ className = "" }: AndalusianDividerProps) {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center gap-4 select-none ${className}`}
    >
      <span className="h-px flex-1 bg-[#DDD6C8]" />
      <JaralEmblem label="" className="h-3.5 w-3.5 text-[#8C5A3C]" />
      <span className="h-px flex-1 bg-[#DDD6C8]" />
    </div>
  );
}
