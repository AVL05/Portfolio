"use client";

import { useState } from "react";
import { Pause, Play } from "lucide-react";
import { TECHNOLOGIES } from "@/lib/projects";
import type { Translation } from "@/lib/translations";

export function TechnologyBand({ label, copy }: { label: string; copy: Translation["band"] }) {
  const [paused, setPaused] = useState(false);
  const items = TECHNOLOGIES.map((name) => (
    <li key={name}>{name}<span aria-hidden="true">✦</span></li>
  ));

  return (
    <div id="skills" className="tech-band" data-paused={paused}>
      <div className="tech-window">
        <div className="tech-track">
          <ul aria-label={label} className="tech-list">{items}</ul>
          <ul aria-hidden="true" className="tech-list tech-duplicate">{items}</ul>
        </div>
      </div>
      <button type="button" className="tech-control" aria-pressed={paused} aria-label={copy.pause} title={paused ? copy.resume : copy.pause} onClick={() => setPaused(!paused)}>
        {paused ? <Play size={18} aria-hidden="true" /> : <Pause size={18} aria-hidden="true" />}
      </button>
    </div>
  );
}
