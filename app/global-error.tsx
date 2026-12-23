"use client";

import { usePathname } from "next/navigation";
import "./globals.css";
import { fontVariables } from "@/lib/fonts";
import { getLocaleFromPathname } from "@/lib/i18n-paths";

export default function GlobalError({ retry }: { retry: () => void }) {
  const language = getLocaleFromPathname(usePathname() ?? "/");
  const isEnglish = language === "en";

  return (
    <html lang={language}>
      <body className={`${fontVariables}`}>
        <title>{isEnglish ? "Unexpected error" : "Error inesperado"}</title>
        <main className="utility-page">
          <div className="utility-copy">
            <h1 className="heading heading-large">
              {isEnglish ? "Something went wrong." : "Algo ha salido mal."}
            </h1>
            <p>
              {isEnglish
                ? "The page could not be displayed. Try loading it again."
                : "No se ha podido mostrar la página. Intenta cargarla de nuevo."}
            </p>
            <button
              type="button"
              onClick={retry}
              className="button button-solid"
            >
              {isEnglish ? "Try again" : "Reintentar"}
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}
