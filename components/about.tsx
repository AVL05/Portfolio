import Image from "next/image";
import type { Translation } from "@/lib/translations";

export function About({ t }: { t: Translation }) {
  return (
    <section id="about" className="wrap about" aria-labelledby="about-heading">
      <figure className="about-portrait">
        <Image
          src="/corte/alex-vicente.webp" alt={t.hero.portraitAlt} width={960} height={1200}
          sizes="(max-width: 760px) calc(100vw - 40px), 36vw"
        />
      </figure>
      <div className="about-text">
        <h2 id="about-heading" className="heading">{t.about.title}</h2>
        {t.about.text.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        <dl className="facts">
          {t.about.facts.map(({ label, text }) => <div key={label}><dt>{label}</dt><dd>{text}</dd></div>)}
        </dl>
      </div>
    </section>
  );
}
