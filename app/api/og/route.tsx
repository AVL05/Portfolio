import { ImageResponse } from "next/og";
import { COLORS } from "@/lib/design";

const translations = {
  es: {
    subtitle: "Desarrollador Web Full-Stack Junior",
    stack: "React, Next.js, PHP y Laravel · Valencia",
  },
  en: {
    subtitle: "Junior Full-Stack Web Developer",
    stack: "React, Next.js, PHP and Laravel · Valencia",
  },
};

export function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const t = searchParams.get("lang") === "en" ? translations.en : translations.es;
  const title = searchParams.get("title")?.slice(0, 100) || "Alex Vicente López";

  return new ImageResponse(
    <div style={{
      height: "100%", width: "100%", display: "flex", flexDirection: "column", justifyContent: "center",
      padding: "72px 88px", backgroundColor: COLORS.background, color: COLORS.foreground,
      borderBottom: `12px solid ${COLORS.primary}`,
    }}>
      <div style={{ position: "absolute", top: 60, left: 88, fontSize: 23, fontWeight: 700, color: COLORS.primary }}>
        ALEVICLOP.DEV
      </div>
      <div style={{
        fontSize: title.length > 36 ? 62 : 92, fontWeight: 800,
        lineHeight: 1.02, textTransform: "uppercase", letterSpacing: "-0.03em",
      }}>
        {title}
      </div>
      <div style={{ fontSize: 32, fontWeight: 700, color: COLORS.primary, marginTop: 28 }}>{t.subtitle}</div>
      <div style={{ fontSize: 23, color: COLORS.muted, marginTop: 14 }}>{t.stack}</div>
    </div>,
    { width: 1200, height: 630 },
  );
}
