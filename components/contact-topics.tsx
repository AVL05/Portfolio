"use client";

import { useState } from "react";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { useLanguage } from "@/lib/language-context";
import { GITHUB_URL, LINKEDIN_URL, SITE_EMAIL } from "@/lib/site";

export function ContactTopics({ onSelect }: { onSelect: (body: string) => void }) {
  const { t: { contact } } = useLanguage();
  const [topicIndex, setTopicIndex] = useState(0);
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">("idle");
  const topic = contact.topics[topicIndex];
  const mailto = `mailto:${SITE_EMAIL}?subject=${encodeURIComponent(topic.subject)}&body=${encodeURIComponent(topic.body)}`;

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(SITE_EMAIL);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("error");
    }
  }

  return (
    <>
      <div className="contact-topics">
        <div className="action-row topic-options" role="group" aria-label={contact.topicGroup}>
          {contact.topics.map(({ label, body }, index) => (
            <button
              className="pill pill-toggle" type="button" key={label} aria-pressed={topicIndex === index}
              aria-controls="topic-preview" onClick={() => { setTopicIndex(index); onSelect(body); }}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="topic-preview" id="topic-preview">
          <div aria-live="polite">
            <p className="topic-subject">{contact.subject}: {topic.subject}</p>
            <p className="topic-body">{topic.body}</p>
          </div>
          <a className="pill pill-outline" href={mailto}>{contact.mail}<ArrowRight aria-hidden="true" /></a>
        </div>
      </div>
      <div className="action-row contact-links">
        <button className="pill pill-primary" type="button" onClick={copyEmail}>
          {contact.copy} {SITE_EMAIL}
        </button>
        <a className="pill pill-secondary" href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">LinkedIn<ArrowUpRight aria-hidden="true" /></a>
        <a className="pill pill-secondary" href={GITHUB_URL} target="_blank" rel="noopener noreferrer">GitHub<ArrowUpRight aria-hidden="true" /></a>
        <div className={copyStatus === "idle" ? "sr-only" : "copy-status"} role="status">
          {copyStatus === "copied" && <>{contact.copied}<Check aria-hidden="true" size={16} /></>}
          {copyStatus === "error" && <>{contact.copyFailed} <a href={`mailto:${SITE_EMAIL}`}>{SITE_EMAIL}</a></>}
        </div>
      </div>
    </>
  );
}
