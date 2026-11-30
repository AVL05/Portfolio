import Image from "next/image";
import { ArrowDown } from "lucide-react";
import type { Locale } from "@/lib/i18n-paths";
import { CV_HREF } from "@/lib/site";
import type { Translation } from "@/lib/translations";
import { BriefTrigger } from "@/components/brief-dialog";
import { HeroSpotlight, MeshPortrait } from "@/components/hero-effects";

export function Hero({ language, t }: { language: Locale; t: Translation }) {
  return (
    <HeroSpotlight>
      <div className="wrap hero-layout">
        <div className="hero-copy rise">
          <p className="hero-availability"><span aria-hidden="true">● </span>{t.hero.availability}</p>
          <h1 className="hero-name">
            Alex<br /><span className="hero-last-name">Vicente</span>{" "}<span className="sr-only">López</span>
          </h1>
          <p className="hero-role">{t.hero.role}</p>
          <p id="about" className="hero-description">{t.hero.description}</p>
          <div className="action-row hero-actions">
            <a className="pill pill-primary" href="#projects">{t.hero.work}<ArrowDown aria-hidden="true" /></a>
            <a className="pill pill-secondary" href={CV_HREF[language]} download data-track="cv-download">{t.hero.cv}</a>
            <BriefTrigger className="pill pill-dashed">{t.brief.prompt}</BriefTrigger>
          </div>
        </div>
        <MeshPortrait copy={t.hero}>
          <Image
            src="/rediseno/retrato.webp" alt={t.hero.portraitAlt} width={510} height={630}
            sizes="(max-width: 480px) calc(100vw - 40px), (max-width: 760px) 440px, (max-width: 1260px) 34vw, 440px"
            preload
          />
          <Image
            src="/rediseno/malla.webp" alt="" width={510} height={630}
            sizes="(max-width: 480px) calc(100vw - 40px), (max-width: 760px) 440px, (max-width: 1260px) 34vw, 440px"
            className="portrait-mesh"
          />
        </MeshPortrait>
      </div>
    </HeroSpotlight>
  );
}
