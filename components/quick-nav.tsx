"use client";

import { Search } from "lucide-react";
import { SectionLink } from "@/components/section-link";
import type { Translation } from "@/lib/translations";

const items = ["projects", "experience", "contact"] as const;

/** Navigation within thumb reach on narrow screens. The header keeps it on wide ones. */
export function QuickNav({ t, base }: { t: Translation; base: string }) {
  return (
    <nav className="quick-nav" aria-label={t.navigation.quick}>
      {items.map((id) => <SectionLink base={base} id={id} key={id}>{t.sections[id]}</SectionLink>)}
      <button
        type="button" aria-haspopup="dialog" aria-label={t.navigation.palette}
        onClick={(event) => {
          event.currentTarget.focus({ preventScroll: true });
          document.querySelector<HTMLButtonElement>(".palette-trigger")?.click();
        }}
      >
        <Search aria-hidden="true" size={20} />
      </button>
    </nav>
  );
}
