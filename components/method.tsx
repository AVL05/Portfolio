import { ArrowUpRight } from "lucide-react";
import { RACEFINDER_REPORT_URL } from "@/lib/site";
import type { Translation } from "@/lib/translations";

export function Method({ copy }: { copy: Translation["process"] }) {
  return (
    <section id="process" className="stratum method" data-kind="logic" aria-labelledby="process-heading">
      <div className="wrap">
        <div className="method-head">
          <h2 id="process-heading" className="heading">{copy.title}</h2>
          <p>{copy.intro}</p>
        </div>
        <ol className="method-steps">
          {copy.steps.map(({ name, text }) => <li key={name}><h3>{name}</h3><p>{text}</p></li>)}
        </ol>
        <div className="found">
          <div>
            <h3>{copy.foundTitle}</h3>
            <p>{copy.foundIntro}</p>
            <a className="button" href={RACEFINDER_REPORT_URL}>{copy.report}<ArrowUpRight aria-hidden="true" /></a>
          </div>
          <ul>
            {copy.found.map(({ title, text }) => <li key={title}><strong>{title}</strong><p>{text}</p></li>)}
          </ul>
        </div>
      </div>
    </section>
  );
}
