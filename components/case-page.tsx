import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { PlateStack } from "@/components/plate-stack";
import { SiteFrame } from "@/components/site-frame";
import { caseLabels, getCase } from "@/lib/cases";
import { casePath, homePath, type Locale } from "@/lib/i18n-paths";
import { projectLiveUrl } from "@/lib/projects";
import { translations } from "@/lib/translations";
import "./case.css";

export function CasePage({ slug, language }: { slug: string; language: Locale }) {
  const { project, copy, next } = getCase(slug, language)!;
  const labels = caseLabels(language);
  const t = translations[language];
  const live = projectLiveUrl(project.live, language);
  const nextCopy = getCase(next.slug, language)!.copy;

  return (
    <SiteFrame language={language}>
      <article className="case" data-project={slug}>
        <header className="wrap case-head">
          <Link className="text-button case-back" href={`${homePath(language)}#projects`}><ArrowLeft aria-hidden="true" />{labels.all}</Link>
          <p className="meta">{copy.category}<span>{copy.status}</span></p>
          <h1 className="heading heading-large">{project.title}</h1>
          <p className="case-summary">{copy.summary}</p>
          <div className="action-row">
            {live && <a className="button button-solid" href={live}>{slug === "raw-vives" ? t.projects.openSite : t.projects.openDemo}<ArrowUpRight aria-hidden="true" /></a>}
            {project.code && <a className="button" href={project.code}>{t.projects.openCode}<ArrowUpRight aria-hidden="true" /></a>}
          </div>
        </header>

        <figure className="wrap case-screen">
          <ViewTransition name={`screen-${slug}`} share="screen-morph" default="none">
            <Image {...project.image} alt={copy.imageAlt} sizes="(max-width: 1376px) calc(100vw - 40px), 1280px" preload />
          </ViewTransition>
          <figcaption>{copy.note}</figcaption>
        </figure>

        <div className="wrap case-intro">
          <section aria-labelledby="case-context">
            <h2 id="case-context">{labels.context}</h2>
            {copy.context.map((text) => <p key={text}>{text}</p>)}
          </section>
          <dl className="facts">
            <div><dt>{labels.role}</dt><dd>{copy.role}</dd></div>
            <div><dt>{labels.stack}</dt><dd>{project.tech.join(", ")}</dd></div>
          </dl>
        </div>

        <section className="case-section" aria-labelledby="case-section">
          <div className="wrap case-section-layout">
            <h2 id="case-section" className="heading">{labels.section}</h2>
            <PlateStack slug={slug} layers={copy.layers} image={project.image} sizes="(max-width: 900px) 84vw, 48vw" />
            <ol className="case-layers">
              {copy.layers.map(({ kind, name, text }) => (
                <li key={kind}>
                  <span className="slab" data-kind={kind} aria-hidden="true" />
                  <h3><span>{labels.kinds[kind]}</span>{name}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="wrap case-decisions" aria-labelledby="case-decisions">
          <h2 id="case-decisions" className="heading">{labels.decisions}</h2>
          <ul>
            {copy.decisions.map(({ title, text }) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}
          </ul>
        </section>

        <section className="stratum case-challenges" data-kind="logic" aria-labelledby="case-challenges">
          <div className="wrap">
            <h2 id="case-challenges" className="heading">{labels.challenges}</h2>
            {copy.challenges.map(({ title, problem, solution }) => (
              <div className="challenge" key={title}>
                <h3>{title}</h3>
                <dl><div><dt>{labels.problem}</dt><dd>{problem}</dd></div><div><dt>{labels.solution}</dt><dd>{solution}</dd></div></dl>
              </div>
            ))}
          </div>
        </section>

        {copy.gallery.length > 0 && (
          <section className="wrap case-gallery" aria-labelledby="case-gallery">
            <h2 id="case-gallery" className="heading">{labels.gallery}</h2>
            {copy.gallery.map(({ caption }, index) => (
              <figure key={caption}>
                <Image {...project.gallery[index]} alt={`${project.title}. ${caption}`} sizes="(max-width: 900px) calc(100vw - 40px), 62vw" />
                <figcaption>{caption}</figcaption>
              </figure>
            ))}
          </section>
        )}

        <section className="stratum case-state" data-kind="data">
          <dl className="wrap">
            <div><dt>{labels.evidence}</dt><dd>{copy.evidence}</dd></div>
            <div><dt>{labels.state}</dt><dd>{copy.state}</dd></div>
          </dl>
        </section>

        <Link className="stratum case-next" data-kind="tests" href={casePath(next.slug, language)}>
          <span className="wrap">
            <span>{labels.next}</span>
            <strong className="heading heading-large">{next.title}</strong>
            <span>{nextCopy.summary}</span>
            <ArrowRight aria-hidden="true" />
          </span>
        </Link>
      </article>
    </SiteFrame>
  );
}
