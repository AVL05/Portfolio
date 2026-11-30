import type { Locale } from "@/lib/i18n-paths";
import { contactTemplates, translations } from "@/lib/translations";
import { BriefDialog } from "@/components/brief-dialog";
import { Contact } from "@/components/contact";
import { Hero } from "@/components/hero";
import { WorkProcess } from "@/components/work-process";
import { FeaturedProjects, OtherProjects } from "@/components/projects";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { TechnologyBand } from "@/components/technology-band";
import { Timeline } from "@/components/timeline";
import "./home.css";

export function HomePage({ language }: { language: Locale }) {
  const t = translations[language];

  return (
    <div className="portfolio-home">
      <SiteHeader t={t} />
      <main id="main-content" tabIndex={-1}>
        <Hero language={language} t={t} />
        <TechnologyBand label={t.sections.skills} copy={t.band} />
        <section id="projects" className="wrap projects-section" aria-labelledby="projects-heading">
          <h2 id="projects-heading" className="display-heading">{t.sections.projects}</h2>
          <FeaturedProjects />
          <OtherProjects />
        </section>
        <WorkProcess copy={t.process} />
        <Timeline t={t} />
        <section id="contact" className="wrap contact-section" aria-labelledby="contact-heading">
          <h2 className="contact-heading" id="contact-heading" tabIndex={-1}>{t.contact.heading}<span>?</span></h2>
          <p className="contact-intro">{t.contact.desc}</p>
          <Contact templates={contactTemplates} />
        </section>
      </main>
      <SiteFooter language={language} copy={t.contact} />
      <BriefDialog />
    </div>
  );
}
