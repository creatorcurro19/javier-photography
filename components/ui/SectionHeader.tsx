import { AndalusianStarMark } from "@/components/ui/AndalusianMotif";

type SectionHeaderProps = {
  label: string;
  title: string;
  description?: string;
  className?: string;
  headingId?: string;
};

export default function SectionHeader({
  label,
  title,
  description,
  className = "",
  headingId,
}: SectionHeaderProps) {
  return (
    <header className={className}>
      <p className="mb-2 inline-flex items-center gap-2 text-xs font-medium text-[#8C5A3C]">
        <AndalusianStarMark className="h-2.5 w-2.5 text-[#8C5A3C]/70" />
        <span>{label}</span>
      </p>
      <h2
        id={headingId}
        className="font-serif text-3xl font-normal tracking-tight leading-[1.12] text-[#161614] sm:text-4xl md:text-5xl"
      >
        {title}
      </h2>
      {description && (
        <p className="mt-4 max-w-2xl text-sm sm:text-base leading-relaxed text-[#5E5A51] font-light">
          {description}
        </p>
      )}
    </header>
  );
}
