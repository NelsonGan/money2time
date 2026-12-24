import type { ReactNode } from "react";

/** The top of an inner page: its title, a line or two about it, and whatever acts on it. */
export function PageHead({
  title,
  lead,
  children,
}: {
  title: string;
  lead?: string;
  children?: ReactNode;
}) {
  return (
    <header className="px-(--gutter) pt-12 pb-16 lg:pt-24 lg:pb-24">
      <h1 className="title max-w-[12em]">{title}</h1>
      {lead ? <p className="lead mt-6 lg:mt-8">{lead}</p> : null}
      {children}
    </header>
  );
}
