import type { Metadata } from "next";
import "./globals.css";
import { fontVariables } from "@/lib/fonts";
import { NotFoundContent } from "@/components/not-found-content";

export const metadata: Metadata = {
  title: "Página no encontrada",
  description: "La dirección no existe o ha cambiado.",
  robots: { index: false, follow: false },
};

/**
 * Global 404 for unmatched URLs (required with multiple root layouts:
 * group-level not-found files cannot cover paths outside their subtree).
 * Bypasses layouts by design, so it owns its document, styles and fonts.
 * Content localizes client-side purely from the URL path.
 */
export default function GlobalNotFound() {
  return (
    <html lang="es">
      <body
        className={fontVariables}
      >
        <NotFoundContent />
      </body>
    </html>
  );
}
