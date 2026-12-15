interface SectionHeadingProps {
  sectionId: string;
  index: string;
  eyebrow: string;
  title: string;
}

export function SectionHeading({ sectionId, index, eyebrow, title }: SectionHeadingProps) {
  return (
    <header>
      <p className="flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.22em] text-accent-strong">
        <span className="tabular-nums">{index}</span>
        <span aria-hidden="true" className="h-px w-10 bg-accent" />
        {eyebrow}
      </p>
      <h2 id={`${sectionId}-title`} className="mt-6 max-w-3xl text-4xl leading-[1.08] tracking-[-0.01em] md:text-5xl lg:text-6xl">
        {title}
      </h2>
    </header>
  );
}
