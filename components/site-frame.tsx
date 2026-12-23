import type { ReactNode } from "react";
import { BriefDialog } from "@/components/brief-dialog";
import { QuickNav } from "@/components/quick-nav";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { homePath, type Locale } from "@/lib/i18n-paths";
import { translations } from "@/lib/translations";

/** Header, touch navigation, main landmark and footer shared by the home and the case pages. */
export function SiteFrame({ language, home = false, children }: { language: Locale; home?: boolean; children: ReactNode }) {
  const t = translations[language];
  const base = home ? "" : homePath(language);
  return (
    <>
      <SiteHeader t={t} base={base} />
      <main id="main-content" tabIndex={-1}>{children}</main>
      <SiteFooter language={language} copy={t.contact} />
      <QuickNav t={t} base={base} />
      <BriefDialog base={base} />
    </>
  );
}
