import { BriefTrigger } from "@/components/brief-dialog";
import { CommandPalette } from "@/components/command-palette";
import { LanguageToggle } from "@/components/language-toggle";
import { ScrollProgress } from "@/components/scroll-progress";
import type { Translation } from "@/lib/translations";

const navigation = ["projects", "process", "experience", "contact"] as const;

export function SiteHeader({ t }: { t: Translation }) {
  return (
    <header className="portfolio-header">
      <div className="wrap header-layout">
        <a className="wordmark" href="#hero">Alex<span>.</span>Vicente</a>
        <nav className="header-nav" aria-label={t.navigation.sections}>
          {navigation.map((id) => <a href={`#${id}`} key={id}>{t.sections[id]}</a>)}
        </nav>
        <div className="header-actions">
          <BriefTrigger className="header-pill header-brief" label={`30 s · ${t.brief.title}`}>30 s</BriefTrigger>
          <CommandPalette triggerClassName="header-pill palette-trigger" />
          <LanguageToggle />
        </div>
      </div>
      <ScrollProgress />
    </header>
  );
}
