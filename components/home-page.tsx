import type { Locale } from "@/lib/i18n-paths";
import { caseLabels } from "@/lib/cases";
import { contactTemplates, translations } from "@/lib/translations";
import { About } from "@/components/about";
import { Contact } from "@/components/contact";
import { Hero } from "@/components/hero";
import { Method } from "@/components/method";
import { Skills, Timeline } from "@/components/profile";
import { Projects } from "@/components/projects";
import { SiteFrame } from "@/components/site-frame";
import "./home.css";

export function HomePage({ language }: { language: Locale }) {
  const t = translations[language];

  return (
    <SiteFrame language={language} home>
      <Hero language={language} t={t} />
      <About t={t} />
      <Projects language={language} t={t} />
      <Method copy={t.process} />
      <Skills t={t} kinds={caseLabels(language).kinds} />
      <Timeline t={t} />
      <section id="contact" className="stratum contact" data-kind="tests" aria-labelledby="contact-heading">
        <div className="wrap contact-layout">
          <div className="contact-lead">
            <h2 className="heading heading-huge" id="contact-heading" tabIndex={-1}>{t.contact.heading}</h2>
            <p>{t.contact.desc}</p>
          </div>
          <Contact templates={contactTemplates} />
        </div>
      </section>
    </SiteFrame>
  );
}
