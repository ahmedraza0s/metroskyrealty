export function PendingLabel({ children = "Content pending" }: { children?: React.ReactNode }) {
  return (
    <span className="inline-block border border-current px-2 py-1 font-sans text-xs font-semibold uppercase tracking-[0.18em]">
      {children}
    </span>
  );
}
