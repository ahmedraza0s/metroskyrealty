const tones = {
  page: "bg-paper text-ink",
  surface: "bg-surface text-ink",
  dark: "bg-ink text-page",
} as const;

interface SectionProps {
  id: string;
  tone?: keyof typeof tones;
  children: React.ReactNode;
}

export function Section({ id, tone = "page", children }: SectionProps) {
  return (
    <section
      id={id}
      data-tone={tone === "dark" ? "dark" : undefined}
      aria-labelledby={`${id}-title`}
      className={`scroll-mt-18 overflow-hidden py-20 md:py-28 lg:py-36 ${tones[tone]}`}
    >
      {children}
    </section>
  );
}

export function Container({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12 ${className}`}>{children}</div>;
}
