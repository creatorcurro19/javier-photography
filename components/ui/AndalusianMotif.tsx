import { useId } from "react";

interface AndalusianStarMarkProps {
  className?: string;
}

/**
 * Estrella tartésica / nazarí de 8 puntas en trazo fino (Rub el Hizb geométrica).
 * Pensada como detalle discreto o marca de agua tipográfica, sin competir con JaralEmblem.
 */
export function AndalusianStarMark({
  className = "h-3.5 w-3.5 text-[#8C5A3C]",
}: AndalusianStarMarkProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      shapeRendering="geometricPrecision"
      className={`shrink-0 ${className}`}
    >
      <rect
        x="5"
        y="5"
        width="14"
        height="14"
        stroke="currentColor"
        strokeWidth="1.25"
      />
      <rect
        x="5"
        y="5"
        width="14"
        height="14"
        stroke="currentColor"
        strokeWidth="1.25"
        transform="rotate(45 12 12)"
      />
      <circle cx="12" cy="12" r="1.4" fill="currentColor" />
    </svg>
  );
}

/**
 * Micro-cenefa calada con ritmo geométrico fino de lacería (6px de altura).
 */
export function AndalusianMicroCenefa({
  className = "text-[#8C5A3C]",
}: {
  className?: string;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const patternId = `jaral-micro-${uid}`;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none w-full overflow-hidden opacity-35 select-none ${className}`}
    >
      <svg
        width="100%"
        height="6"
        xmlns="http://www.w3.org/2000/svg"
        className="block w-full"
      >
        <defs>
          <pattern
            id={patternId}
            width="18"
            height="6"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M0 3 H6 L9 0.75 L12 3 H18 M6 3 L9 5.25 L12 3"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.7"
            />
          </pattern>
        </defs>
        <rect width="100%" height="6" fill={`url(#${patternId})`} />
      </svg>
    </div>
  );
}

interface AndalusianCenefaProps {
  className?: string;
  fadeEdges?: boolean;
  variant?: "estrella" | "sebka";
}

/**
 * Divisor editorial minimalista con motivo andalusí central en trazo fino.
 */
export function AndalusianCenefa({
  className = "",
  fadeEdges = true,
  variant = "estrella",
}: AndalusianCenefaProps) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none flex items-center justify-center gap-3.5 select-none opacity-60 ${className}`}
    >
      <span
        className={`h-px flex-1 ${
          fadeEdges
            ? "bg-gradient-to-r from-transparent via-current/25 to-current/40"
            : "bg-current/25"
        }`}
      />
      {variant === "sebka" ? (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 42 14"
          fill="none"
          className="h-3.5 w-10 shrink-0"
          shapeRendering="geometricPrecision"
        >
          <path
            d="M1 7 L7 2 L13 7 L19 2 L25 7 L31 2 L37 7 L41 7 M1 7 L7 12 L13 7 L19 12 L25 7 L31 12 L37 7"
            stroke="currentColor"
            strokeWidth="0.95"
          />
          <circle cx="21" cy="7" r="1.2" fill="currentColor" />
        </svg>
      ) : (
        <div className="flex items-center gap-2 shrink-0">
          <span className="h-1 w-1 rotate-45 border border-current/70" />
          <AndalusianStarMark className="h-3.5 w-3.5" />
          <span className="h-1 w-1 rotate-45 border border-current/70" />
        </div>
      )}
      <span
        className={`h-px flex-1 ${
          fadeEdges
            ? "bg-gradient-to-l from-transparent via-current/25 to-current/40"
            : "bg-current/25"
        }`}
      />
    </div>
  );
}

/**
 * Trazo vertical sutil de rombos mudéjares para márgenes interiores.
 */
export function AndalusianVerticalCenefa({
  className = "text-[#8C5A3C]",
}: {
  className?: string;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const patternId = `jaral-vert-${uid}`;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none h-full w-1.5 opacity-25 select-none ${className}`}
    >
      <svg width="6" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern
            id={patternId}
            width="6"
            height="18"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M3 0 V6 L0.75 9 L3 12 V18 M3 6 L5.25 9 L3 12"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.7"
            />
          </pattern>
        </defs>
        <rect width="6" height="100%" fill={`url(#${patternId})`} />
      </svg>
    </div>
  );
}

/**
 * Marca de agua geométrica casi oculta (2.2 % de opacidad por defecto) inspirada en
 * lacería nazarí y sebka almohade, fundida hacia los bordes sin ruido visual.
 */
export function AndalusianBackgroundPattern({
  variant = "laceria",
  className = "text-[#161614] opacity-[0.022]",
  mask = "edges",
}: {
  variant?: "laceria" | "sebka";
  className?: string;
  mask?: "none" | "top" | "edges";
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const patternId = `jaral-bg-${variant}-${uid}`;

  const maskStyle =
    mask === "edges"
      ? {
          maskImage:
            "radial-gradient(ellipse 84% 72% at 50% 44%, black 12%, transparent 80%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 84% 72% at 50% 44%, black 12%, transparent 80%)",
        }
      : mask === "top"
        ? {
            maskImage:
              "linear-gradient(to bottom, transparent 0%, black 18%, black 80%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, transparent 0%, black 18%, black 80%, transparent 100%)",
          }
        : undefined;

  return (
    <div
      aria-hidden="true"
      style={maskStyle}
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
    >
      <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          {variant === "sebka" ? (
            <pattern
              id={patternId}
              width="56"
              height="84"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M28 0 L56 28 L28 56 L0 28 Z M0 42 L28 70 L56 42 M28 14 L42 28 L28 42 L14 28 Z M28 56 V84"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.7"
              />
            </pattern>
          ) : (
            <pattern
              id={patternId}
              width="72"
              height="72"
              patternUnits="userSpaceOnUse"
            >
              <rect
                x="14"
                y="14"
                width="44"
                height="44"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.65"
              />
              <rect
                x="14"
                y="14"
                width="44"
                height="44"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.65"
                transform="rotate(45 36 36)"
              />
              <path
                d="M0 36 H14 M58 36 H72 M36 0 V14 M36 58 V72"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.6"
              />
            </pattern>
          )}
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
    </div>
  );
}

export function AndalusianCollectionBackdrop({
  variant = "laceria",
}: {
  variant?: "laceria" | "sebka";
}) {
  return (
    <AndalusianBackgroundPattern
      variant={variant}
      mask="edges"
      className="text-[#161614] opacity-[0.024]"
    />
  );
}

export const AndalusianPageBackdrop = AndalusianCollectionBackdrop;

/**
 * Pequeñas cantoneras de golpe en seco para tarjetas de edición limitada,
 * vales regalo y certificados de envío.
 */
export function AndalusianCornerOrnaments({
  className = "text-[#8C5A3C]/35",
}: {
  className?: string;
}) {
  const cornerPath = "M1 13 V4 L4 1 H13 M3.5 3.5 L6.5 6.5";
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 select-none ${className}`}
    >
      <svg
        viewBox="0 0 14 14"
        fill="none"
        className="absolute top-2.5 left-2.5 h-3.5 w-3.5"
      >
        <path d={cornerPath} stroke="currentColor" strokeWidth="0.95" />
      </svg>
      <svg
        viewBox="0 0 14 14"
        fill="none"
        className="absolute top-2.5 right-2.5 h-3.5 w-3.5 rotate-90"
      >
        <path d={cornerPath} stroke="currentColor" strokeWidth="0.95" />
      </svg>
      <svg
        viewBox="0 0 14 14"
        fill="none"
        className="absolute bottom-2.5 right-2.5 h-3.5 w-3.5 rotate-180"
      >
        <path d={cornerPath} stroke="currentColor" strokeWidth="0.95" />
      </svg>
      <svg
        viewBox="0 0 14 14"
        fill="none"
        className="absolute bottom-2.5 left-2.5 h-3.5 w-3.5 -rotate-90"
      >
        <path d={cornerPath} stroke="currentColor" strokeWidth="0.95" />
      </svg>
    </div>
  );
}

interface AndalusianDividerProps {
  className?: string;
}

export function AndalusianDivider({ className = "" }: AndalusianDividerProps) {
  return (
    <AndalusianCenefa
      variant="estrella"
      fadeEdges
      className={`text-[#8C5A3C] ${className}`}
    />
  );
}
