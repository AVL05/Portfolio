"use client";

import { useState } from "react";
import type { Translation } from "@/lib/translations";

export function WorkProcess({ copy }: { copy: Translation["process"] }) {
  const [active, setActive] = useState(0);
  const step = copy.steps[active];

  return (
    <section id="process" className="wrap process-section" aria-labelledby="process-heading">
      <h2 id="process-heading" className="display-heading">{copy.title}<br /><span>{copy.accent}</span></h2>
      <div className="process-steps">
        {copy.steps.map(({ name }, index) => (
          <button type="button" key={name} onClick={() => setActive(index)} aria-pressed={active === index} aria-controls="process-detail">
            <span aria-hidden="true">0{index + 1}</span>
            {name}
          </button>
        ))}
      </div>
      <div className="process-detail" id="process-detail" aria-live="polite">
        <p>{step.text}</p>
        <div className="process-file">
          <p>{step.file}</p>
          <ul>
            {step.lines.map((line) => <li key={line}><span aria-hidden="true">› </span>{line}</li>)}
          </ul>
        </div>
      </div>
    </section>
  );
}
