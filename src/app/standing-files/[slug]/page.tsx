import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { LabelTape } from "@/components/EvidenceChip";
import { BackToTop } from "@/components/BackToTop";
import { BulletinRefList } from "@/components/BulletinRefList";
import { Footer } from "@/components/Footer";
import {
  StructuredData,
  createBreadcrumbSchema,
  createStandingFileSchema,
} from "@/components/StructuredData";
import { StandingFileCard } from "@/components/standing-files/StandingFileCard";
import { StandingFileEssay, StandingFileLede } from "@/components/standing-files/StandingFileBody";
import {
  DrawerContents,
  Recommendations,
  ReportCard,
  StandingFileEvents,
} from "@/components/standing-files/StandingFileSidebar";
import {
  fetchStandingFileBySlug,
  fetchStandingFileEvents,
  fetchStandingFileSlugs,
  fetchStandingFiles,
} from "@/lib/sanity/fetchers";
import { urlFor } from "@/lib/sanity/image";
import { todayISO } from "@/lib/events";
import { formatLongDate, toParagraphs, truncateMeta } from "@/lib/utils";
import {
  DEFAULT_STATUS_LINE,
  FILED_CARD,
  STANDING_FILES_PATH,
  caseFilePath,
  fileCountLabel,
  standingFilePath,
} from "@/lib/standingFiles";
import { SHARE_IMAGE } from "@/lib/share-image";

// The events box lists upcoming dates, which go stale with the calendar even
// when Sanity doesn't change, so rebuild at least daily. Publishing a
// standing file or an event also refreshes it through the Sanity webhook.
export const revalidate = 86400;

export async function generateStaticParams() {
  const slugs = await fetchStandingFileSlugs();
  return slugs.map((slug) => ({ slug }));
}

// ── SEO metadata ─────────────────────────────────────────

const hasText = (value?: string): value is string =>
  typeof value === "string" && value.trim().length > 0;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const file = await fetchStandingFileBySlug(slug);
  if (!file) return { title: "Standing File Not Found" };

  // The title tag leads with the topic, never a creature name. A hand-written
  // metaTitle is used verbatim (title.absolute skips the root template).
  const socialTitle = hasText(file.metaTitle) ? file.metaTitle : `${file.title} | Bureau File Review`;
  const description = hasText(file.metaDescription)
    ? file.metaDescription
    : truncateMeta(file.summary);
  const path = standingFilePath(slug);
  const image = file.ogImage?.asset
    ? {
        url: urlFor(file.ogImage).width(1200).height(630).fit("crop").auto("format").url(),
        width: 1200,
        height: 630,
        alt: file.ogImage.alt || file.title,
      }
    : SHARE_IMAGE;

  return {
    title: { absolute: socialTitle },
    description,
    alternates: { canonical: path },
    openGraph: {
      title: socialTitle,
      description,
      type: "article",
      url: path,
      modifiedTime: file.revisedAt,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [image],
    },
  };
}

// ── Page ─────────────────────────────────────────────────

const sectionLabel =
  "font-typewriter text-xs tracking-eyebrow uppercase text-muted-foreground pb-1.5 mb-4 border-b border-border";

export default async function StandingFilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const file = await fetchStandingFileBySlug(slug);
  // In-preparation files have no page yet: the query only returns open ones.
  if (!file) notFound();

  const [events, allFiles] = await Promise.all([
    fetchStandingFileEvents(file.eventsMatch, todayISO()),
    fetchStandingFiles(),
  ]);
  const others = allFiles.filter((f) => f._id !== file._id);
  const legend = file.eventsMatch?.legends?.[0];
  const caseFiles = file.caseFiles ?? [];

  return (
    <div className="min-h-screen bg-background paper-texture">
      <StructuredData
        type="standingFile"
        data={createStandingFileSchema({
          title: file.title,
          subtitle: file.subtitle,
          description: hasText(file.metaDescription) ? file.metaDescription : file.summary,
          slug: file.slug,
          revisedAt: file.revisedAt,
          image: file.ogImage?.asset
            ? urlFor(file.ogImage).width(1200).height(630).fit("crop").auto("format").url()
            : undefined,
          caseFiles: caseFiles.map((c) => ({
            name: c.file.name,
            path: caseFilePath(c.file._type, c.file.slug),
          })),
        })}
      />
      <StructuredData
        type="breadcrumb"
        data={createBreadcrumbSchema([
          { name: "Field Guide", url: "/" },
          { name: "Standing Files", url: STANDING_FILES_PATH },
          { name: file.sfNumber },
        ])}
      />

      <main id="main-content" className="max-w-6xl mx-auto px-6 lg:px-8 pb-16">
        {/* Breadcrumb */}
        <div className="py-4">
          <Breadcrumb>
            <BreadcrumbList className="font-typewriter uppercase tracking-widest text-xs">
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link href="/">Field Guide</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator>/</BreadcrumbSeparator>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link href={STANDING_FILES_PATH}>Standing Files</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator>/</BreadcrumbSeparator>
              <BreadcrumbItem>
                <BreadcrumbPage>{file.sfNumber}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        {/* ── Header ─────────────────────────────────────────── */}
        <header className="pb-6 mb-8 border-b-2 border-foreground/70">
          <div className="flex flex-wrap gap-2 mb-4">
            <LabelTape>Standing File {file.sfNumber}</LabelTape>
            <LabelTape>
              Rev. <time dateTime={file.revisedAt}>{formatLongDate(file.revisedAt)}</time>
            </LabelTape>
            <LabelTape>{fileCountLabel(caseFiles.length)}</LabelTape>
          </div>
          <h1 className="font-display font-bold text-foreground leading-[1.08] tracking-tight text-hero text-balance mb-2">
            {file.title}
          </h1>
          {file.subtitle && (
            <p className="font-display font-bold text-xl text-muted-foreground mb-5">{file.subtitle}</p>
          )}
          {file.lede?.length > 0 && <StandingFileLede value={file.lede} />}
        </header>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-12 items-start">
          {/* ── Main column ─────────────────────────────────── */}
          <div className="min-w-0 space-y-10">
            {file.shortAnswer && (
              <section aria-labelledby="short-answer" className="memo-paper rounded-sm border border-border/40 px-7 py-6">
                <h2 id="short-answer" className="relative z-2 font-typewriter text-xs tracking-eyebrow uppercase text-muted-foreground mb-3">
                  The Short Answer
                </h2>
                <div className="relative z-2 space-y-3">
                  {toParagraphs(file.shortAnswer).map((p, i) => (
                    <p key={i} className="text-base leading-relaxed text-bureau-ink">
                      {p}
                    </p>
                  ))}
                </div>
              </section>
            )}

            {caseFiles.length > 0 && (
              <section aria-labelledby="regional-files">
                <h2 id="regional-files" className={sectionLabel}>
                  The Regional Files
                </h2>
                <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {caseFiles.map((entry) => (
                    <li key={entry._key} className="flex">
                      <Link
                        href={caseFilePath(entry.file._type, entry.file.slug)}
                        className={`${FILED_CARD} group flex w-full flex-col gap-2 p-5 no-underline hover:shadow-offset-hover`}
                      >
                        {entry.placeLabel && (
                          <span className="font-typewriter text-xs tracking-eyebrow uppercase text-muted-foreground">
                            {entry.placeLabel}
                          </span>
                        )}
                        {/* The hub links each file by its own name. */}
                        <h3 className="font-display font-bold text-xl leading-tight text-foreground group-hover:text-primary transition-colors">
                          {entry.file.name}
                        </h3>
                        {entry.blurb && (
                          <p className="text-sm leading-relaxed text-foreground/85 line-clamp-4">{entry.blurb}</p>
                        )}
                        <span className="mt-auto pt-1 font-typewriter text-xs tracking-label uppercase text-primary">
                          Open case file <span aria-hidden="true">→</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {file.body?.length > 0 && (
              <article>
                <StandingFileEssay body={file.body} glossary={file.glossary} />
              </article>
            )}

            <BulletinRefList heading="From the Bureau Bulletins" bulletins={file.relatedBulletins ?? []} />
          </div>

          {/* ── Sidebar (drops below the essay on phones) ───── */}
          <aside className="min-w-0 space-y-7" aria-label="About this standing file">
            <DrawerContents entries={caseFiles} />
            <StandingFileEvents events={events} fallback={file.eventsFallback} legend={legend} />
            <Recommendations items={file.recommendations} />
            <ReportCard prompt={file.reportPrompt} />
          </aside>
        </div>

        {/* ── Other standing files ────────────────────────────── */}
        {others.length > 0 && (
          <section aria-labelledby="other-standing-files" className="mt-14 pt-6 border-t-2 border-foreground/70">
            <h2 id="other-standing-files" className={sectionLabel}>
              Other Standing Files
            </h2>
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {others.map((other) => (
                <li key={other._id} className="flex [&>*]:w-full">
                  <StandingFileCard file={other} size="compact" />
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* ── Status line and release footer ──────────────────── */}
        <div className="mt-12 pt-4 border-t border-dashed border-border text-center space-y-2">
          <p className="font-typewriter text-xs tracking-eyebrow uppercase text-muted-foreground">
            {hasText(file.statusLine) ? file.statusLine : DEFAULT_STATUS_LINE}
          </p>
          <p className="text-xs leading-relaxed text-muted-foreground max-w-2xl mx-auto">
            This file has been approved for public release by the Bureau&apos;s Field Documentation
            Division. Certain witness identifying information has been redacted. Certain other
            information has been redacted for reasons the Bureau is not currently at liberty to
            disclose.
          </p>
        </div>
      </main>

      <BackToTop />
      <Footer />
    </div>
  );
}
