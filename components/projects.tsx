"use client";

import Image from "next/image";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type PointerEvent } from "react";
import { finePointer, relativePoint } from "@/components/pointer-effects";
import { useLanguage } from "@/lib/language-context";
import { FEATURED_PROJECTS, OTHER_PROJECTS, projectLiveUrl, type ProjectImage } from "@/lib/projects";
import type { Translation } from "@/lib/translations";

type FeaturedProject = (typeof FEATURED_PROJECTS)[number];
type ProjectCopy = Translation["projects"]["featured"][number];
const STACKED_TABS = "(max-width: 760px)";
const DESKTOP_PREVIEW = "(min-width: 761px) and (hover: hover) and (pointer: fine)";

function subscribeToStackedTabs(onChange: () => void) {
  const query = window.matchMedia(STACKED_TABS);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

const tabsAreStacked = () => window.matchMedia(STACKED_TABS).matches;
const defaultTabOrientation = () => false;

export function FeaturedProjects() {
  const { t } = useLanguage();
  const [selection, setSelection] = useState({ tab: 0, node: 0 });
  const [inside, setInside] = useState(false);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const stacked = useSyncExternalStore(subscribeToStackedTabs, tabsAreStacked, defaultTabOrientation);
  const copyByProject = FEATURED_PROJECTS.map((project) => t.projects.featured.find(({ slug }) => slug === project.slug)!);

  function selectTab(index: number) {
    setSelection((current) => current.tab === index ? current : { tab: index, node: 0 });
  }

  function navigateTabs(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = FEATURED_PROJECTS.length - 1;
    let next;
    switch (event.key) {
      case "ArrowDown":
        if (!stacked) return;
        // Fall through for vertical tabs.
      case "ArrowRight": next = index === last ? 0 : index + 1; break;
      case "ArrowUp":
        if (!stacked) return;
        // Fall through for vertical tabs.
      case "ArrowLeft": next = index === 0 ? last : index - 1; break;
      case "Home": next = 0; break;
      case "End": next = last; break;
      default: return;
    }
    event.preventDefault();
    selectTab(next);
    tabs.current[next]?.focus();
  }

  return (
    <>
      <div className="project-tabs" role="tablist" aria-labelledby="projects-heading" aria-orientation={stacked ? "vertical" : "horizontal"}>
        {FEATURED_PROJECTS.map((project, index) => (
          <button
            type="button" key={project.slug} role="tab" id={`tab-${project.slug}`}
            aria-controls={`panel-${project.slug}`} aria-selected={selection.tab === index}
            tabIndex={selection.tab === index ? 0 : -1}
            ref={(element) => { tabs.current[index] = element; }}
            onClick={() => selectTab(index)}
            onKeyDown={(event) => navigateTabs(event, index)}
          >
            <span className="project-number" aria-hidden="true">0{index + 1}</span>
            <strong>{project.title}</strong>
            <span className="project-category">{copyByProject[index].category}</span>
          </button>
        ))}
      </div>
      <div>
        {FEATURED_PROJECTS.map((project, index) => (
          <div role="tabpanel" id={`panel-${project.slug}`} aria-labelledby={`tab-${project.slug}`} key={project.slug} hidden={selection.tab !== index}>
            {selection.tab === index && (
              <ProjectPanel
                project={project} copy={copyByProject[index]} inside={inside} setInside={setInside}
                node={selection.node} setNode={(node) => setSelection({ tab: index, node })}
              />
            )}
          </div>
        ))}
      </div>
    </>
  );
}

function ProjectPanel({
  project, copy, inside, setInside, node, setNode,
}: {
  project: FeaturedProject;
  copy: ProjectCopy;
  inside: boolean;
  setInside: (value: boolean) => void;
  node: number;
  setNode: (node: number) => void;
}) {
  const { language, t } = useLanguage();
  const browser = useRef<HTMLDivElement>(null);
  const live = projectLiveUrl(project.live, language);

  function tilt(event: PointerEvent<HTMLDivElement>) {
    if (inside || !finePointer(event) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const point = relativePoint(event);
    browser.current?.style.setProperty("--tilt-x", `${(50 - point.y) / 14}deg`);
    browser.current?.style.setProperty("--tilt-y", `${(point.x - 50) / 14}deg`);
  }

  function resetTilt() {
    browser.current?.style.removeProperty("--tilt-x");
    browser.current?.style.removeProperty("--tilt-y");
  }

  return (
    <div className="project-panel">
      <div className="project-visual">
        <div className="action-row project-view" role="group" aria-label={t.projects.view}>
          <button type="button" className="pill pill-toggle" aria-pressed={!inside} onClick={() => setInside(false)}>{t.projects.capture}</button>
          <button type="button" className="pill pill-toggle" aria-pressed={inside} onClick={() => { resetTilt(); setInside(true); }}>{t.projects.inside}</button>
        </div>
        <div className="project-perspective" onPointerMove={tilt} onPointerLeave={resetTilt}>
          <div className="project-browser" ref={browser}>
            <div className="project-address">
              <span className="window-dots" aria-hidden="true"><i /><i /><i /></span>
              <span>{project.address}</span>
            </div>
            {inside ? (
              <div className="architecture">
                <div className="architecture-nodes" role="group" aria-label={t.projects.architecture}>
                  {copy.nodes.map(({ label }, index) => (
                    <div key={label}>
                      {index > 0 && <ArrowDown aria-hidden="true" size={14} />}
                      <button type="button" aria-pressed={node === index} onClick={() => setNode(index)} aria-controls="architecture-description">{label}</button>
                    </div>
                  ))}
                </div>
                <p id="architecture-description" aria-live="polite">{copy.nodes[node].text}</p>
              </div>
            ) : (
              <Image
                {...project.image} alt={copy.imageAlt}
                sizes="(max-width: 760px) calc(100vw - 40px), (max-width: 1376px) 56vw, 749px"
                className="project-capture"
              />
            )}
          </div>
        </div>
      </div>
      <div className="project-description">
        <p>{copy.description}</p>
        <dl>
          {copy.facts.map(({ label, text }) => (
            <div key={label}><dt>{label}</dt><dd>{text}</dd></div>
          ))}
        </dl>
        <p className="project-tech">{project.tech.join(" · ")}</p>
        <div className="action-row">
          {live && (
            <a href={live} className="pill pill-primary" aria-label={`${t.projects.openDemo} · ${project.title}`}>
              {t.projects.openDemo}<ArrowUpRight aria-hidden="true" />
            </a>
          )}
          {project.code && (
            <a href={project.code} className="pill pill-secondary" aria-label={`${t.projects.openCode} · ${project.title}`}>
              {t.projects.openCode}<ArrowUpRight aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

export function OtherProjects() {
  const { language, t } = useLanguage();
  const [preview, setPreview] = useState<ProjectImage>();
  const list = useRef<HTMLDivElement>(null);
  const floating = useRef<HTMLDivElement>(null);
  const previewRow = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (!preview) return;
    const dismiss = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setPreview(undefined);
    };
    window.addEventListener("keydown", dismiss);
    return () => window.removeEventListener("keydown", dismiss);
  }, [preview]);

  function move(event: PointerEvent<HTMLDivElement>) {
    if (!finePointer(event) || !(event.target instanceof Node) || !previewRow.current?.contains(event.target)) return;
    const { x } = relativePoint(event);
    list.current?.style.setProperty("--preview-x", `${x}%`);
  }

  function showPreview(row: HTMLAnchorElement, image?: ProjectImage, clientX?: number) {
    const bounds = list.current?.getBoundingClientRect();
    if (!bounds || !window.matchMedia(DESKTOP_PREVIEW).matches) return;
    const x = clientX === undefined ? 70 : (clientX - bounds.left) / bounds.width * 100;
    previewRow.current = row;
    list.current?.style.setProperty("--preview-x", `${x}%`);
    list.current?.style.setProperty("--preview-y", `${row.getBoundingClientRect().top - bounds.top + 1}px`);
    setPreview(image);
  }

  return (
    <div className="other-projects" id="other" ref={list} onPointerMove={move} onPointerLeave={() => setPreview(undefined)}>
      <h3 id="other-heading">{t.projects.otherLabel}</h3>
      <ul aria-labelledby="other-heading">
        {OTHER_PROJECTS.map((project) => {
          const copy = t.projects.other.find(({ slug }) => slug === project.slug)!;
          const href = project.link === "live" ? projectLiveUrl(project.live, language) ?? project.code : project.code;

          return (
            <li key={project.slug}>
              <a
                className="other-row row-hover" href={href}
                onPointerEnter={(event) => {
                  if (finePointer(event)) showPreview(event.currentTarget, project.preview, event.clientX);
                }}
                onPointerLeave={(event) => {
                  if (event.relatedTarget instanceof Node && floating.current?.contains(event.relatedTarget)) return;
                  setPreview(undefined);
                }}
                onFocus={(event) => {
                  if (event.currentTarget.matches(":focus-visible")) showPreview(event.currentTarget, project.preview);
                }}
                onBlur={() => setPreview(undefined)}
              >
                <strong>{copy.title}</strong><span>{copy.description}</span>
              </a>
            </li>
          );
        })}
      </ul>
      {preview && (
        <div
          className="project-float" ref={floating} aria-hidden="true"
          onPointerLeave={(event) => {
            if (event.relatedTarget instanceof Node && previewRow.current?.contains(event.relatedTarget)) return;
            setPreview(undefined);
          }}
        >
          <Image {...preview} alt="" sizes="300px" />
        </div>
      )}
    </div>
  );
}
