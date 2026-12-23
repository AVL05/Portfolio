import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CasePage } from "@/components/case-page";
import { CASE_SLUGS, getCase } from "@/lib/cases";
import { buildCaseJsonLd, buildCaseMetadata } from "@/lib/seo";

interface Props { params: Promise<{ slug: string }> }

export const dynamicParams = false;

export function generateStaticParams() {
  return CASE_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return buildCaseMetadata((await params).slug, "es");
}

export default async function ProjectCase({ params }: Props) {
  const { slug } = await params;
  if (!getCase(slug, "es")) notFound();
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildCaseJsonLd(slug, "es")) }} />
    <CasePage slug={slug} language="es" />
  </>;
}
