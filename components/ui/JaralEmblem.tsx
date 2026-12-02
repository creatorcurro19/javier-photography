import { useId } from "react";

interface JaralEmblemProps {
  className?: string;
  label?: string;
}

/**
 * Emblema vectorial puro de JARAL (estrella andalusí de 8 puntas + J serif).
 * Renderizado inline sin filtros SVG (feDropShadow) para mantener nitidez vectorial
 * absoluta en pantallas 1x, Retina 2x y 3x sin rasterización en caché.
 */
export default function JaralEmblem({
  className = "h-9 w-9",
  label = "JARAL",
}: JaralEmblemProps) {
  const uid = useId().replace(/:/g, "");
  const bgId = `jaral-bg-${uid}`;
  const goldId = `jaral-gold-${uid}`;
  const ivoryId = `jaral-ivory-${uid}`;
  const clipId = `jaral-clip-${uid}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 512 512"
      role="img"
      aria-label={label}
      shapeRendering="geometricPrecision"
      className={className}
    >
      <defs>
        <radialGradient id={bgId} cx="50%" cy="42%" r="68%">
          <stop offset="0%" stopColor="#191A1E" />
          <stop offset="65%" stopColor="#101114" />
          <stop offset="100%" stopColor="#08090B" />
        </radialGradient>

        <linearGradient id={goldId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#EAD3B1" />
          <stop offset="50%" stopColor="#C5A880" />
          <stop offset="100%" stopColor="#8F7350" />
        </linearGradient>

        <linearGradient id={ivoryId} gradientUnits="userSpaceOnUse" x1="256" y1="156" x2="256" y2="358">
          <stop offset="0%" stopColor="#FAF7F2" />
          <stop offset="100%" stopColor="#DFD8CC" />
        </linearGradient>

        <clipPath id={clipId}>
          <rect width="512" height="512" rx="112" />
        </clipPath>
      </defs>

      <g clipPath={`url(#${clipId})`}>
        <rect width="512" height="512" fill={`url(#${bgId})`} />

        <rect
          x="16"
          y="16"
          width="480"
          height="480"
          rx="96"
          fill="none"
          stroke={`url(#${goldId})`}
          strokeWidth="3"
          strokeOpacity="0.48"
        />

        <g fill="none" stroke={`url(#${goldId})`}>
          <rect x="96" y="96" width="320" height="320" strokeWidth="7" strokeOpacity="0.9" />
          <rect
            x="96"
            y="96"
            width="320"
            height="320"
            strokeWidth="7"
            strokeOpacity="0.9"
            transform="rotate(45 256 256)"
          />
          <rect x="114" y="114" width="284" height="284" strokeWidth="2.5" strokeOpacity="0.45" />
          <rect
            x="114"
            y="114"
            width="284"
            height="284"
            strokeWidth="2.5"
            strokeOpacity="0.45"
            transform="rotate(45 256 256)"
          />
        </g>

        <circle
          cx="256"
          cy="256"
          r="152"
          fill="#0B0C0F"
          stroke={`url(#${goldId})`}
          strokeWidth="3"
          strokeOpacity="0.72"
        />

        <g fill={`url(#${goldId})`}>
          <circle cx="256" cy="54" r="6.5" />
          <circle cx="256" cy="458" r="6.5" />
          <circle cx="54" cy="256" r="6.5" />
          <circle cx="458" cy="256" r="6.5" />
        </g>

        <path
          d="M 224 162 H 330 V 176 H 314 C 304 176 298 182 298 192 V 290 C 298 336 271 360 230 360 C 198 360 176 343 176 320 C 176 306 185 296 198 296 C 210 296 218 304 218 315 C 218 322 214 328 209 332 C 214 338 222 342 232 342 C 254 342 266 325 266 291 V 192 C 266 182 260 176 250 176 H 224 Z"
          fill={`url(#${ivoryId})`}
        />
      </g>
    </svg>
  );
}
