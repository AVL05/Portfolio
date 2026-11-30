"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { useLanguage } from "@/lib/language-context";
import { getAlternatePath, type Locale } from "@/lib/i18n-paths";

export function LanguageToggle() {
  const { language, t } = useLanguage();
  const pathname = usePathname();
  const descriptionId = useId();
  const [hash, setHash] = useState("");

  useEffect(() => {
    const syncHash = () => setHash(window.location.hash);
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, [pathname]);

  const target: Locale = language === "es" ? "en" : "es";
  const href = `${getAlternatePath(pathname, target) ?? (target === "en" ? "/en" : "/")}${hash}`;

  return (
    <Link href={href} hrefLang={target} className="language-switch" aria-describedby={descriptionId}>
      <span data-current={language === "es"}>ES</span>
      <span data-current={language === "en"}>EN</span>
      <span id={descriptionId} className="sr-only">{t.navigation.language}</span>
    </Link>
  );
}
