"use client";

import { useRef, type MouseEvent, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/lib/language-context";
import { CV_HREF } from "@/lib/site";

const BRIEF_ID = "quick-overview";

export function BriefTrigger({ children, className, label }: { children: ReactNode; className: string; label?: string }) {
  function open(event: MouseEvent<HTMLButtonElement>) {
    const dialog = document.getElementById(BRIEF_ID);
    if (!(dialog instanceof HTMLDialogElement) || dialog.open) return;
    event.currentTarget.focus({ preventScroll: true });
    dialog.showModal();
  }

  return (
    <button type="button" className={className} aria-haspopup="dialog" aria-controls={BRIEF_ID} aria-label={label} onClick={open}>
      {children}
    </button>
  );
}

export function BriefDialog({ base }: { base: string }) {
  const { language, t } = useLanguage();
  const brief = t.brief;
  const dialog = useRef<HTMLDialogElement>(null);

  function goToContact() {
    dialog.current?.close();
    document.getElementById("contact-heading")?.focus({ preventScroll: true });
  }

  return (
    <dialog
      id={BRIEF_ID}
      ref={dialog}
      className="brief-dialog"
      aria-label={brief.title}
      onClick={(event) => {
        if (event.target === event.currentTarget) dialog.current?.close();
      }}
    >
      <div className="brief-content">
        <div className="brief-header">
          <strong>{brief.label}</strong>
          <form method="dialog"><button className="button">{brief.close}</button></form>
        </div>
        <p className="brief-headline">{brief.headline}</p>
        <p>{brief.location}</p>
        {brief.items.map(({ title, text }) => <p className="brief-item" key={title}><strong>{title}</strong> {text}</p>)}
        <div className="action-row">
          <a className="button button-solid" href={`${base}#contact`} onClick={goToContact}>{brief.contact}<ArrowRight aria-hidden="true" /></a>
          <a className="button" href={CV_HREF[language]} download data-track="cv-download">{t.hero.cv}</a>
        </div>
      </div>
    </dialog>
  );
}
