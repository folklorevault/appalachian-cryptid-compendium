import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { PortableTextBlock } from "@portabletext/react";
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { BackToTop } from "@/components/BackToTop";
import { NewsletterSignup } from "@/components/NewsletterSignup";
import { BulletinRefList } from "@/components/BulletinRefList";
import { StateRosterList, rosterCount } from "@/components/StateRosterList";
import { BulletinBody } from "@/components/BulletinBody";
import { SpecimenReport } from "@/components/SpecimenReport";
import { Footer } from "@/components/Footer";
import {
  StructuredData,
  createBlogPostingSchema,
  createBreadcrumbSchema,
} from "@/components/StructuredData";
import {
  fetchBulletinBySlug,
  fetchBulletinSlugs,
  fetchBulletins,
  fetchStateRoster,
} from "@/lib/sanity/fetchers";
import { bulletinCategory, pickRelatedBulletins, stateFileCode } from "@/lib/bulletins";
import { formatLongDate, truncateMeta } from "@/lib/utils";
import type {
  BulletinCategory,
  SanityBulletin,
  SanityBulletinListItem,
  StateRoster,
} from "@/types/sanity";
import { SHARE_IMAGE } from "@/lib/share-image";

// ── Static params for build-time generation ──────────────

export async function generateStaticParams() {
  const slugs = await fetchBulletinSlugs();
  return slugs.map((slug) => ({ slug }));
}

// ── SEO metadata ─────────────────────────────────────────

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string } & Record<string, string | string[]>>;
}): Promise<Metadata> {
  const { slug } = await params;
  const bulletin = await fetchBulletinBySlug(slug);

  if (!bulletin) {
    return { title: "Bulletin Not Found" };
  }

  // Hand-authored metaTitle is used verbatim (title.absolute skips the root
  // "| Appalachian Cryptids List" template); the derived fallback keeps it.
  const title = bulletin.metaTitle
    ? { absolute: bulletin.metaTitle }
    : `${bulletin.title} | Bureau Bulletins`;

  // Prefer editor-authored meta description. Else fall back to the summary.
  const rawSummary = bulletin.summary || "";
  const description = bulletin.metaDescription || truncateMeta(rawSummary);

  return {
    title,
    description,
    alternates: {
      canonical: `/bulletin/${slug}`,
    },
    openGraph: {
      title: `${bulletin.title} — Bureau Bulletin ${bulletin.bulletinNumber}`,
      description,
      type: "article",
      url: `https://appalachiancryptid.com/bulletin/${slug}`,
      images: [SHARE_IMAGE],
    },
  };
}

// ── Page ─────────────────────────────────────────────────

export default async function BulletinDetailPage({
  params,
}: {
  params: Promise<{ slug: string } & Record<string, string | string[]>>;
}) {
  const { slug } = await params;
  const bulletin = await fetchBulletinBySlug(slug);

  if (!bulletin) {
    notFound();
  }

  const categoryLabel = bulletinCategory(bulletin.category)?.label ?? bulletin.category;

  const allBulletins = await fetchBulletins();
  const relatedBulletins = pickRelatedBulletins(allBulletins, bulletin);

  // State Files list everything filed in their state, straight from the case
  // files' own state tags, so the count never depends on editing the bulletin.
  const stateCode = stateFileCode(slug);
  const roster = stateCode ? await fetchStateRoster(stateCode) : null;

  return (
    <div className="min-h-screen bg-background paper-texture">
      <StructuredData
        type="blogPosting"
        data={createBlogPostingSchema({
          title: bulletin.title,
          summary: bulletin.summary,
          date: bulletin.date,
          slug: bulletin.slug.current,
          readTime: bulletin.readTime,
        })}
      />
      <StructuredData
        type="breadcrumb"
        data={createBreadcrumbSchema([
          { name: "Bureau Bulletins", url: "/bulletins" },
          { name: bulletin.title },
        ])}
      />
      <main id="main-content">
        {bulletin.format === "specimen" ? (
          <>
            <SpecimenReport bulletin={bulletin} />
            <div className="max-w-3xl mx-auto px-6 pb-12">
              <RelatedFiles bulletin={bulletin} relatedBulletins={relatedBulletins} />
            </div>
          </>
        ) : (
          <>
            {/* Breadcrumb */}
            <div className="max-w-3xl mx-auto px-6 py-4">
              <Breadcrumb>
                <BreadcrumbList className="font-typewriter uppercase tracking-widest text-xs">
                  <BreadcrumbItem>
                    <BreadcrumbLink asChild>
                      <Link href="/bulletins">Bureau Bulletins</Link>
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator>/</BreadcrumbSeparator>
                  <BreadcrumbItem>
                    <BreadcrumbPage>{bulletin.title}</BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
            </div>

            {/* Header */}
            <div className="max-w-3xl mx-auto px-6 pb-6">
              <div className="flex items-center gap-3 flex-wrap mb-3">
                <span className="font-typewriter text-xs font-bold tracking-type text-bureau-ink">
                  {bulletin.bulletinNumber}
                </span>
                <span className="font-typewriter text-xs text-bureau-ink-muted">
                  {formatLongDate(bulletin.date)}
                </span>
                <span
                  className="font-typewriter text-xs tracking-widest uppercase pb-px"
                  style={{
                    color: `hsl(var(--bulletin-${bulletin.category}))`,
                    borderBottom: `1.5px solid hsl(var(--bulletin-${bulletin.category}) / 0.25)`,
                  }}
                >
                  {categoryLabel}
                </span>
                {bulletin.readTime && (
                  <span className="font-typewriter text-xs text-muted-foreground/80">
                    {bulletin.readTime} read
                  </span>
                )}
              </div>

              <h1 className="font-display font-bold text-foreground leading-tight text-[clamp(1.6rem,4vw,2.4rem)] mb-3">
                {bulletin.title}
              </h1>

              {bulletin.summary && (
                <p className="text-sm text-muted-foreground leading-relaxed max-w-2xl">
                  {bulletin.summary}
                </p>
              )}

              {roster && (
                <a
                  href="#files-on-record"
                  className="mt-3 inline-block font-typewriter text-xs tracking-type text-primary underline decoration-dotted underline-offset-4 hover:decoration-solid"
                >
                  {rosterCount(roster)} on record
                </a>
              )}
            </div>

            {/* Divider */}
            <div className="max-w-3xl mx-auto px-6">
              <hr className="border-t-2 border-bureau-ink-muted mb-8" />
            </div>

            {/* Body */}
            <article className="max-w-3xl mx-auto px-6 pb-12">
              {bulletin.body && bulletin.body.length > 0 ? (
                <div className="prose prose-stone max-w-none font-sans text-foreground leading-relaxed [&_p]:mb-4 [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-bold [&_h2]:mt-8 [&_h2]:mb-3 [&_h3]:font-display [&_h3]:text-lg [&_h3]:font-bold [&_h3]:mt-6 [&_h3]:mb-2 [&_blockquote]:border-l-2 [&_blockquote]:border-primary [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-muted-foreground">
                  <BulletinBody value={bulletin.body as PortableTextBlock[]} />
                </div>
              ) : (
                <p className="text-muted-foreground italic font-typewriter text-sm">
                  Full bulletin content not yet available.
                </p>
              )}

              {roster && stateCode && <StateRosterList state={stateCode} roster={roster} />}

              <RelatedFiles
                bulletin={bulletin}
                relatedBulletins={relatedBulletins}
                roster={roster}
              />
            </article>
          </>
        )}
      </main>

      <BackToTop />
      <Footer />
    </div>
  );
}

// Cross-links and the newsletter, shared by both layouts.
function RelatedFiles({
  bulletin,
  relatedBulletins,
  roster,
}: {
  bulletin: SanityBulletin;
  relatedBulletins: SanityBulletinListItem[];
  /** On State Files, the roster above already lists these; show only the rest. */
  roster?: StateRoster | null;
}) {
  const listed = new Set(
    roster ? [...roster.cryptids, ...roster.anomalies].map((file) => file._id) : []
  );
  const relatedCryptids = bulletin.relatedCryptids?.filter((c) => !listed.has(c._id)) ?? [];
  const relatedAnomalies = bulletin.relatedAnomalies?.filter((a) => !listed.has(a._id)) ?? [];

  return (
    <>
      {/* Related Case Files */}
      {relatedCryptids.length > 0 && (
        <div className="mt-10 pt-6 border-t border-border">
          <h2 className="text-lg font-bold text-foreground font-display mb-3">
            {roster ? "Cross-Referenced Case Files" : "Related Case Files"}
          </h2>
          <div className="flex flex-wrap gap-2">
            {relatedCryptids.map((cryptid) => (
              <Link
                key={cryptid._id}
                href={`/cryptid/${cryptid.slug.current}`}
                className="font-typewriter text-xs tracking-type text-primary border border-primary/30 rounded-sm px-2.5 py-1 no-underline hover:bg-primary/5 transition-colors"
              >
                {cryptid.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Related Anomalies */}
      {relatedAnomalies.length > 0 && (
          <div className="mt-6 pt-6 border-t border-border">
            <h2 className="text-lg font-bold text-foreground font-display mb-3">
              Related Anomalies
            </h2>
            <div className="flex flex-wrap gap-2">
              {relatedAnomalies.map((anomaly) => (
                <Link
                  key={anomaly._id}
                  href={`/anomaly/${anomaly.slug.current}`}
                  className="font-typewriter text-xs tracking-type text-accent border border-accent/30 rounded-sm px-2.5 py-1 no-underline hover:bg-accent/5 transition-colors"
                >
                  {anomaly.name}
                </Link>
              ))}
            </div>
          </div>
        )}

      {/* Related Bulletins — keeps the section cross-linked */}
      <BulletinRefList
        heading="Related Bulletins"
        bulletins={relatedBulletins}
      />

      {/* Newsletter */}
      <div className="mt-10 pt-8 border-t border-border">
        <NewsletterSignup variant="compact" />
      </div>
    </>
  );
}
