interface JaralEmblemProps {
  className?: string;
  label?: string;
}

const PETAL_ANGLES = [0, 72, 144, 216, 288] as const;

/**
 * Emblema vectorial plano de JARAL: Corola de Jara (5 pétalos + estambre central).
 * Funciona en 1 tinta (currentColor) sobre Basalto (#121210) o Papel Algodón (#F4F0E8)
 * sin cajas de app ni degradados artificiales.
 */
export default function JaralEmblem({
  className = "h-8 w-8",
  label = "JARAL",
}: JaralEmblemProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 100"
      role="img"
      aria-label={label}
      shapeRendering="geometricPrecision"
      className={className}
      fill="none"
    >
      {PETAL_ANGLES.map((deg) => (
        <path
          key={deg}
          d="M50 38 C43.5 29.5 39 20.5 42.5 12 C45.5 8.8 54.5 8.8 57.5 12 C61 20.5 56.5 29.5 50 38 Z"
          fill="currentColor"
          transform={deg === 0 ? undefined : `rotate(${deg} 50 50)`}
        />
      ))}
      <circle cx="50" cy="50" r="4.3" fill="currentColor" />
    </svg>
  );
}
