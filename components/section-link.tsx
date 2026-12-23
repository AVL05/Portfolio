import Link from "next/link";
import type { ReactNode } from "react";

/** Link to a home section: a plain anchor on the home, a route change everywhere else. */
export function SectionLink({ base, id, children, className }: { base: string; id: string; children: ReactNode; className?: string }) {
  return base
    ? <Link className={className} href={id === "hero" ? base : `${base}#${id}`}>{children}</Link>
    : <a className={className} href={`#${id}`}>{children}</a>;
}
