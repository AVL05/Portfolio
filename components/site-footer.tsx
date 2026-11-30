import Link from "next/link";
import { localizeHref, type Locale } from "@/lib/i18n-paths";
import type { Translation } from "@/lib/translations";

export function SiteFooter({ language, copy }: { language: Locale; copy: Translation["contact"] }) {
  return (
    <footer className="wrap site-footer">
      <div>
        <p>{copy.footer_built}</p>
        <Link href={localizeHref("/legal", language)}>{copy.legal}</Link>
      </div>
    </footer>
  );
}
