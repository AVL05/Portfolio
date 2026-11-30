import type { Translation } from "@/lib/translations";

export function Timeline({ t }: { t: Translation }) {
  return (
    <div className="wrap timeline">
      <section id="experience" className="timeline-experience" aria-labelledby="experience-heading">
        <h2 id="experience-heading">{t.sections.experience}</h2>
        {t.experience.map((item) => (
          <article className="experience-item row-hover" key={item.company}>
            <p className="experience-date">{item.period} · {item.location}</p>
            <h3>{item.title} · {item.company}</h3>
            <p className="experience-description">{item.description}</p>
          </article>
        ))}
      </section>
      <section id="education" className="timeline-education" aria-labelledby="education-heading">
        <h2 id="education-heading">{t.sections.education}</h2>
        {t.education.map((item) => (
          <p className="education-item" key={item.title}><strong>{item.title}</strong><br /><span>{item.detail}</span></p>
        ))}
        <p className="education-item"><strong>{t.languages.title}</strong><br /><span>{t.languages.detail}</span></p>
      </section>
    </div>
  );
}
