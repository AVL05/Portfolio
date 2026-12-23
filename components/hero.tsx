import { ArrowDown } from "lucide-react";
import type { Locale } from "@/lib/i18n-paths";
import { CV_HREF } from "@/lib/site";
import type { Translation } from "@/lib/translations";
import { BriefTrigger } from "@/components/brief-dialog";
import { CorteStage } from "@/components/corte/corte-stage";
import { NameStack } from "@/components/corte/name-stack";

export function Hero({ language, t }: { language: Locale; t: Translation }) {
  const { hero } = t;
  return (
    <section id="hero" className="hero" aria-labelledby="hero-heading">
      <CorteStage
        label={hero.strataLabel} strata={hero.strata}
        copy={
          <div className="hero-copy">
            <p className="hero-role">{hero.role}</p>
            <p className="hero-description">{hero.description}</p>
            <div className="action-row">
              <a className="button button-solid" href="#projects">{hero.work}<ArrowDown aria-hidden="true" /></a>
              <a className="button" href={CV_HREF[language]} download data-track="cv-download">{hero.cv}</a>
              <BriefTrigger className="text-button hero-brief">{t.brief.prompt}</BriefTrigger>
            </div>
            <p className="hero-availability">{hero.availability}</p>
          </div>
        }
      >
        <h1 id="hero-heading" className="hero-name">
          <span className="sr-only">Alex Vicente López</span>
          <NameStack />
        </h1>
      </CorteStage>
    </section>
  );
}
