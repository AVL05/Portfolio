"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { localizeHref, type Locale } from "@/lib/i18n-paths";

/**
 * Standalone 404 content for global-not-found (no layout providers there).
 * The locale derives purely from the URL path. The first render always
 * matches the server output (Spanish) so hydration never mismatches;
 * English takes over after mount only on /en/* URLs.
 */
export function NotFoundContent() {
  const pathname = usePathname();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  const language: Locale =
    ready && pathname !== null && pathname !== undefined && (pathname === "/en" || pathname.startsWith("/en/"))
      ? "en"
      : "es";

  return (
    <main id="main-content" lang={language} className="utility-page">
      <div className="utility-copy">
        <p className="utility-code">404</p>
        <h1 className="heading heading-large">
          {language === "es" ? "Página no encontrada." : "Page not found."}
        </h1>
        <p>
          {language === "es"
            ? "La dirección no existe o ha cambiado. Los proyectos siguen en la portada."
            : "This address does not exist or has changed. The projects are still on the home page."}
        </p>
        <div className="action-row">
          <Link href={localizeHref("/", language)} className="button button-solid">
            {language === "es" ? "Volver al portfolio" : "Back to portfolio"}
          </Link>
          <Link href={localizeHref("/#projects", language)} className="button">
            {language === "es" ? "Ver proyectos" : "View projects"}
          </Link>
        </div>
      </div>
    </main>
  );
}
