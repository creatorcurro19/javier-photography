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
      <p className="mb-2 text-xs font-medium text-[#8C5A3C]">
        {label}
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
