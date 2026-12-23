import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { PlateStack } from "@/components/plate-stack";
import { caseLabels, getCase } from "@/lib/cases";
import { casePath, type Locale } from "@/lib/i18n-paths";
import { FEATURED_PROJECTS, OTHER_PROJECTS, projectLiveUrl } from "@/lib/projects";
import type { Translation } from "@/lib/translations";

export function Projects({ language, t }: { language: Locale; t: Translation }) {
  const { kinds } = caseLabels(language);
  return (
    <section id="projects" className="projects" aria-labelledby="projects-heading">
      <div className="wrap projects-head">
        <h2 id="projects-heading" className="heading heading-large">{t.sections.projects}</h2>
        <p>{t.projects.intro}</p>
      </div>
      {FEATURED_PROJECTS.map(({ slug, title, image }, index) => {
        const { copy } = getCase(slug, language)!;
        const href = casePath(slug, language);
        return (
          <article className="spread" data-project={slug} data-side={index % 2 ? "right" : "left"} key={slug} aria-labelledby={`project-${slug}`}>
            <div className="wrap spread-layout">
              <Link className="spread-plates" href={href} tabIndex={-1} aria-hidden="true">
                <PlateStack morph slug={slug} layers={copy.layers} image={image} angle={index % 2 ? 0.2 : -0.2} sizes="(max-width: 900px) 84vw, 48vw" />
              </Link>
              <div className="spread-text">
                <p className="meta">{copy.category}<span>{copy.status}</span></p>
                <h3 id={`project-${slug}`}><Link href={href}>{title}</Link></h3>
                <p className="spread-summary">{copy.summary}</p>
                <ul className="layer-list">
                  {copy.layers.map(({ kind, name }) => (
                    <li key={kind}><span className="slab" data-kind={kind} aria-hidden="true" /><span>{kinds[kind]}</span> {name}</li>
                  ))}
                </ul>
                <Link className="button" href={href} aria-label={`${t.projects.caseStudy}: ${title}`}>{t.projects.caseStudy}<ArrowRight aria-hidden="true" /></Link>
              </div>
            </div>
          </article>
        );
      })}
      <div className="wrap other" id="other">
        <h3 id="other-heading">{t.projects.otherLabel}</h3>
        <ul aria-labelledby="other-heading">
          {OTHER_PROJECTS.map(({ slug, tech, code, live, origin }) => {
            const copy = t.projects.other.find((item) => item.slug === slug)!;
            const demo = projectLiveUrl(live, language);
            return (
              <li key={slug}>
                <div><strong>{copy.title}</strong><span className="tag">{copy.status}</span></div>
                <p>{copy.description}<span>{tech.join(", ")}</span></p>
                <div className="other-links">
                  {demo && <a href={demo} aria-label={`${t.projects.live}: ${copy.title}`}>{t.projects.live}<ArrowUpRight aria-hidden="true" /></a>}
                  {code && <a href={code} aria-label={`${t.projects.code}: ${copy.title}`}>{t.projects.code}<ArrowUpRight aria-hidden="true" /></a>}
                  {origin && <a href={origin.href} aria-label={`${t.projects.origin}: ${origin.name}`}>{origin.name}<ArrowUpRight aria-hidden="true" /></a>}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
