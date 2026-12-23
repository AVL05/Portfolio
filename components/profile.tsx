import type { Translation } from "@/lib/translations";
import { SKILLS } from "@/lib/skills";

export function Skills({ t, kinds }: { t: Translation; kinds: Record<string, string> }) {
  const { skills } = t;
  const place = (used: string) => used === "placement" ? skills.placement : used === "site" ? skills.site : used;
  return (
    <section id="skills" className="wrap skills" aria-labelledby="skills-heading">
      <h2 id="skills-heading" className="heading">{skills.title}</h2>
      <div className="skill-groups">
        {SKILLS.map(({ kind, items }) => (
          <section key={kind} aria-labelledby={`skills-${kind}`}>
            <h3 id={`skills-${kind}`}><span className="slab" data-kind={kind} aria-hidden="true" />{kinds[kind]}</h3>
            <dl>
              {items.map(({ name, used }) => <div key={name}><dt>{name}</dt><dd>{used.map(place).join(", ")}</dd></div>)}
            </dl>
          </section>
        ))}
      </div>
    </section>
  );
}

export function Timeline({ t }: { t: Translation }) {
  return (
    <div className="stratum timeline" data-kind="data">
      <div className="wrap timeline-layout">
        <section id="experience" aria-labelledby="experience-heading">
          <h2 id="experience-heading" className="heading">{t.sections.experience}</h2>
          {t.experience.map((item) => (
            <article key={item.company}>
              <p>{item.period}<br />{item.location}</p>
              <div><h3>{item.company}</h3><p className="timeline-role">{item.title}</p><p>{item.description}</p></div>
            </article>
          ))}
        </section>
        <section id="education" aria-labelledby="education-heading">
          <h2 id="education-heading" className="heading">{t.sections.education}</h2>
          <ul>
            {t.education.map((item) => <li key={item.title}><strong>{item.title}</strong><span>{item.detail}</span></li>)}
            <li><strong>{t.languages.title}</strong><span>{t.languages.detail}</span></li>
          </ul>
        </section>
      </div>
    </div>
  );
}
