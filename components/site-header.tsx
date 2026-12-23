import { BriefTrigger } from "@/components/brief-dialog";
import { CommandPalette } from "@/components/command-palette";
import { LanguageToggle } from "@/components/language-toggle";
import { SectionLink } from "@/components/section-link";
import type { Translation } from "@/lib/translations";

const navigation = ["projects", "process", "experience", "contact"] as const;

export function SiteHeader({ t, base }: { t: Translation; base: string }) {
  return (
    <header className="site-header">
      <div className="wrap header-layout">
        <SectionLink className="wordmark" base={base} id="hero">Alex Vicente</SectionLink>
        <nav className="header-nav" aria-label={t.navigation.sections}>
          {navigation.map((id) => <SectionLink base={base} id={id} key={id}>{t.sections[id]}</SectionLink>)}
        </nav>
        <div className="header-actions">
          <BriefTrigger className="text-button header-brief" label={t.brief.title}>{t.brief.short}</BriefTrigger>
          <CommandPalette triggerClassName="text-button palette-trigger" />
          <LanguageToggle />
        </div>
      </div>
    </header>
  );
}
