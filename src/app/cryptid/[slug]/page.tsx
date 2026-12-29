import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { truncateMeta, toParagraphs } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Stamp } from "@/components/Stamp";
import { BureauMemo } from "@/components/BureauMemo";
import { ShareButtons } from "@/components/ShareButtons";
import { CaseSources } from "@/components/CaseSources";
import { BackToTop } from "@/components/BackToTop";
import {
  FilingCabinet,
  FilingDrawer,
  FilingCabinetControls,
} from "@/components/FilingDrawer";
import { MapPin, Calendar, Globe } from "lucide-react";
import {
  StructuredData,
  createCryptidArticleSchema,
  createBreadcrumbSchema,
  createFAQPageSchema,
  createSightingListSchema,
} from "@/components/StructuredData";
import { SightingDistribution } from "@/components/SightingDistribution";
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { NewsletterSignup } from "@/components/NewsletterSignup";
import { DeferredMount } from "@/components/DeferredMount";
import { ReportSightingCTA } from "@/components/ReportSightingCTA";
import { FieldSupplyDrop } from "@/components/FieldSupplyDrop";
import { BulletinRefList } from "@/components/BulletinRefList";
import { WhereToCelebrate } from "@/components/WhereToCelebrate";
import {
  CrossReferenceTabs,
  AlsoInStandingFile,
} from "@/components/standing-files/StandingFileBacklinks";
import { Footer } from "@/components/Footer";
import {
  fetchCryptidBySlug,
  fetchCryptidSlugs,
  fetchRelatedCryptids,
  fetchAnomaliesInStates,
  fetchBulletinsReferencing,
  fetchEventsReferencing,
  fetchStandingFilesForCase,
} from "@/lib/sanity/fetchers";
import { urlFor } from "@/lib/sanity/image";

// ── Static params for build-time generation ──────────────

// The "Where to celebrate" box shows event status, which changes with the
// date as well as with Sanity, so rebuild daily.
export const revalidate = 86400;

export async function generateStaticParams() {
  const slugs = await fetchCryptidSlugs();
  return slugs.map((slug) => ({ slug }));
}

// ── SEO metadata ─────────────────────────────────────────

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string } & Record<string, string | string[]>>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cryptid = await fetchCryptidBySlug(slug);

  if (!cryptid) {
    return { title: "Case File Not Found" };
  }

  const hasText = (value?: string): value is string =>
    typeof value === "string" && value.trim().length > 0;

  // Hand-authored metaTitle is used verbatim (title.absolute skips the root
  // "| Appalachian Cryptids List" template). Whitespace-only fields are
  // treated as empty, but non-empty editor text is never trimmed or rewritten.
  const fallbackTitle = `${cryptid.name} | Sightings & Case File`;
  const socialTitle = hasText(cryptid.metaTitle)
    ? cryptid.metaTitle
    : fallbackTitle;
  const title = hasText(cryptid.metaTitle)
    ? { absolute: cryptid.metaTitle }
    : fallbackTitle;

  // Prefer editor-authored meta description. Else build a CTR-optimized
  // fallback from the most useful existing case-file summary.
  const detail =
    cryptid.fileAbstract || cryptid.subhead || cryptid.description || "";
  const firstDoc = cryptid.firstDocumented ? ` First documented ${cryptid.firstDocumented}.` : "";
  const candidate = `${cryptid.name} — ${cryptid.location}.${firstDoc} ${detail}`.trim();
  const description = hasText(cryptid.metaDescription)
    ? cryptid.metaDescription
    : truncateMeta(candidate);

  return {
    title,
    description,
    alternates: {
      canonical: `/cryptid/${slug}`,
    },
    openGraph: {
      title: socialTitle,
      description,
      type: "article",
      url: `/cryptid/${slug}`,
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
    },
  };
}

// ── Page ─────────────────────────────────────────────────

export default async function CryptidDetailPage({
  params,
}: {
  params: Promise<{ slug: string } & Record<string, string | string[]>>;
}) {
  const { slug } = await params;
  const cryptid = await fetchCryptidBySlug(slug);

  if (!cryptid) {
    notFound();
  }

  const [relatedCryptids, nearbyAnomalies, referencingBulletins, celebrations, standingFiles] = await Promise.all([
    fetchRelatedCryptids({
      slug: cryptid.slug?.current,
      region: cryptid.region,
      states: cryptid.states,
      classification: cryptid.classification,
      tags: cryptid.tags,
    }),
    fetchAnomaliesInStates(cryptid.states),
    fetchBulletinsReferencing(cryptid._id),
    fetchEventsReferencing(cryptid._id),
    fetchStandingFilesForCase(cryptid._id),
  ]);

  const imageUrl = cryptid.image
    ? urlFor(cryptid.image)
        .width(640)
        .fit("max")
        .quality(70)
        .auto("format")
        .url()
    : "";



  const caseNumber = `${(cryptid.slug?.current ?? "UNK").toUpperCase().slice(0, 3)}-${(cryptid.slug?.current?.length ?? 0).toString().padStart(3, "0")}`;


  return (
    <div className="min-h-screen bg-background paper-texture">
      <StructuredData
        type="article"
        data={createCryptidArticleSchema({
          name: cryptid.name,
          description: cryptid.subhead || cryptid.description || "",
          image: imageUrl,
          slug: cryptid.slug?.current,
          tags: cryptid.tags,
          location: cryptid.location,
          sources: cryptid.sources,
        })}
      />
      <StructuredData
        type="breadcrumb"
        data={createBreadcrumbSchema([
          { name: "Cryptid Directory", url: "/" },
          { name: cryptid.name },
        ])}
      />
      {cryptid.declassifiedBriefings &&
        cryptid.declassifiedBriefings.length > 0 && (
          <StructuredData
            type="faq"
            data={createFAQPageSchema(cryptid.declassifiedBriefings)}
          />
        )}
      {cryptid.sightings && cryptid.sightings.length > 0 && (
        <StructuredData
          type="itemList"
          data={createSightingListSchema(cryptid.name, cryptid.sightings)}
        />
      )}

      <main id="main-content">
        {/* Breadcrumb Navigation */}
        <div className="max-w-6xl mx-auto px-6 py-4">
          <Breadcrumb>
            <BreadcrumbList className="font-typewriter uppercase tracking-widest text-xs">
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link href="/">Cryptid Directory</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator>/</BreadcrumbSeparator>
              <BreadcrumbItem>
                <BreadcrumbPage>{cryptid.name}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        <div className="max-w-6xl mx-auto px-6 pb-8">
          {/* Standing files that gather this case file */}
          <CrossReferenceTabs files={standingFiles} />

          {/* Cover Sheet — photo clipped to left, identifying info on right */}
          <div className="flex flex-col sm:flex-row gap-6 sm:gap-8 mb-10 items-start">
            {imageUrl && (
              <div className="relative shrink-0 w-[220px] sm:w-[280px] lg:w-[320px]">
                <div className="relative overflow-hidden rounded-sm border-2 border-bureau-border shadow-[3px_3px_8px_rgba(42,42,42,0.15)]">
                  <Image
                    src={imageUrl}
                    alt={
                      (cryptid.imageAlt || cryptid.name).length > 125
                        ? (cryptid.imageAlt || cryptid.name).slice(0, 122) + '...'
                        : (cryptid.imageAlt || cryptid.name)
                    }
                    width={640}
                    height={853}
                    priority
                    sizes="(max-width: 640px) 220px, (max-width: 1024px) 280px, 320px"
                    className="w-full h-auto sepia-light"
                  />
                </div>
                <div className="absolute -bottom-2 -right-2">
                  <Stamp text="Documented" variant="primary" rotation={-8} className="text-xs px-2 py-0.5" />
                </div>
              </div>
            )}

            <div className="flex-1 min-w-0 pt-1">
              <div className="text-xs uppercase tracking-eyebrow text-muted-foreground font-typewriter mb-2">
                Case File #{caseNumber}
              </div>
              <h1 className="text-title font-bold text-foreground font-display mb-2 leading-tight">
                {cryptid.name}
              </h1>
              {cryptid.subhead && (
                <p className="text-sm text-foreground/80 leading-relaxed mb-3 max-w-lg">
                  {cryptid.subhead}
                </p>
              )}
              {cryptid.scientificName && (
                <p className="text-base italic text-muted-foreground mb-4">
                  {cryptid.scientificName}
                </p>
              )}

              <div className="space-y-2 pt-3 border-t border-dashed border-[hsl(var(--bureau-border)/0.5)]">
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="h-4 w-4 text-primary shrink-0" />
                  <span className="text-xs uppercase tracking-wider text-muted-foreground font-typewriter w-20 shrink-0">Location</span>
                  <span className="text-foreground">{cryptid.location}</span>
                </div>
                {cryptid.firstDocumented && (
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="h-4 w-4 text-accent shrink-0" />
                    <span className="text-xs uppercase tracking-wider text-muted-foreground font-typewriter w-20 shrink-0">First Doc.</span>
                    <span className="text-foreground">{cryptid.firstDocumented}</span>
                  </div>
                )}
                {cryptid.region && (
                  <div className="flex items-center gap-2 text-sm">
                    <Globe className="h-4 w-4 text-muted-foreground shrink-0" />
                    <span className="text-xs uppercase tracking-wider text-muted-foreground font-typewriter w-20 shrink-0">Region</span>
                    <span className="text-foreground">{cryptid.region}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* File Abstract — always-visible summary of record, entity-first for search snippets */}
          {cryptid.fileAbstract && (
            <section aria-labelledby="file-abstract-heading" className="mb-10">
              <div className="relative rounded-sm border-2 border-bureau-border/60 bg-bureau-manila-light shadow-[0_1px_2px_rgba(0,0,0,0.06),0_1px_3px_rgba(0,0,0,0.1)]">
                <div className="flex items-center gap-3 px-5 py-2 border-b-2 border-bureau-border/40 bg-bureau-manila">
                  <span
                    id="file-abstract-heading"
                    className="font-typewriter text-xs font-bold tracking-label uppercase text-foreground"
                  >
                    File Abstract
                  </span>
                  <span
                    className="flex-1 border-t border-dashed border-bureau-border/40"
                    aria-hidden="true"
                  />
                  <span className="font-typewriter text-[0.65rem] tracking-eyebrow uppercase text-bureau-ink-muted">
                    Summary of Record
                  </span>
                </div>
                <div className="px-5 py-4 bg-bureau-paper text-bureau-ink text-[0.95rem] leading-relaxed space-y-3 shadow-[inset_0_2px_4px_rgba(0,0,0,0.04)]">
                  {toParagraphs(cryptid.fileAbstract).map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
              </div>
            </section>
          )}

          <WhereToCelebrate events={celebrations} />

          {/* Case File Sections — styled like open folders in the cabinet (always-visible, not togglable,
              so headings carry the search query); chrome matches the File Abstract box above */}
          {cryptid.caseFileSections && cryptid.caseFileSections.length > 0 && (
            <div className="mb-10 space-y-6">
              {cryptid.caseFileSections.map((section) => (
                <section
                  key={section._key}
                  aria-labelledby={`cfs-${section._key}`}
                  className="relative rounded-sm border-2 border-bureau-border/60 bg-bureau-manila-light shadow-[0_1px_2px_rgba(0,0,0,0.06),0_1px_3px_rgba(0,0,0,0.1)]"
                >
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-5 py-2.5 border-b-2 border-bureau-border/40 bg-bureau-manila">
                    <h2
                      id={`cfs-${section._key}`}
                      className="font-display text-lg font-bold text-foreground leading-tight"
                    >
                      {section.heading}
                    </h2>
                    {section.label && (
                      <>
                        <span
                          className="flex-1 min-w-4 border-t border-dashed border-bureau-border/40"
                          aria-hidden="true"
                        />
                        <span className="font-typewriter text-[0.65rem] tracking-eyebrow uppercase text-bureau-ink-muted">
                          {section.label}
                        </span>
                      </>
                    )}
                  </div>
                  <div className="px-5 py-4 bg-bureau-paper text-bureau-ink text-[0.95rem] leading-relaxed space-y-3 shadow-[inset_0_2px_4px_rgba(0,0,0,0.04)]">
                    {toParagraphs(section.body).map((p, i) => (
                      <p key={i} className="whitespace-pre-line">
                        {p}
                      </p>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}

          {/* Sightings Distribution — structured, always-visible record list
              (SEO target for "[name] sightings"); Phase 4 embeds the map here */}
          <SightingDistribution
            cryptidName={cryptid.name}
            sightings={cryptid.sightings}
          />

          {/* Detailed Sections - Filing Cabinet */}
          {(cryptid.physicalDescription ||
            cryptid.behavior ||
            cryptid.habitat ||
            cryptid.diet ||
            cryptid.notableSightings) && (
            <div className="mb-8">
              <FilingCabinet
                defaultOpen={
                  cryptid.physicalDescription ? ["physical"] : []
                }
              >
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-foreground font-display">
                    Case Sections
                  </h2>
                  <FilingCabinetControls />
                </div>

                {cryptid.physicalDescription && (
                  <FilingDrawer value="physical" label="Physical Profile">
                    <p className="whitespace-pre-line">
                      {cryptid.physicalDescription}
                    </p>
                  </FilingDrawer>
                )}
                {cryptid.behavior && (
                  <FilingDrawer value="behavior" label="Behavioral Notes">
                    <p className="whitespace-pre-line">{cryptid.behavior}</p>
                  </FilingDrawer>
                )}
                {cryptid.habitat && (
                  <FilingDrawer value="habitat" label="Habitat Analysis">
                    <p className="whitespace-pre-line">{cryptid.habitat}</p>
                  </FilingDrawer>
                )}
                {cryptid.diet && (
                  <FilingDrawer value="diet" label="Dietary Report">
                    <p className="whitespace-pre-line">{cryptid.diet}</p>
                  </FilingDrawer>
                )}
                {cryptid.notableSightings && (
                  <FilingDrawer value="sightings" label="Sighting Timeline">
                    <p className="whitespace-pre-line">
                      {cryptid.notableSightings}
                    </p>
                  </FilingDrawer>
                )}
              </FilingCabinet>
            </div>
          )}

          {/* Declassified Briefings (FAQ) */}
          {cryptid.declassifiedBriefings &&
            cryptid.declassifiedBriefings.length > 0 && (
              <div className="mb-8">
                <FilingCabinet defaultOpen={[]}>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-bold text-foreground font-display">
                      Declassified Briefings
                    </h2>
                    <FilingCabinetControls />
                  </div>
                  {cryptid.declassifiedBriefings.map((briefing) => (
                    <FilingDrawer
                      key={briefing._key}
                      value={briefing._key}
                      label={briefing.question}
                    >
                      <p className="whitespace-pre-line">{briefing.answer}</p>
                    </FilingDrawer>
                  ))}
                </FilingCabinet>
              </div>
            )}

          {/* Witness Testimonies */}
          {cryptid.testimonies && cryptid.testimonies.length > 0 && (
            <div className="mb-8">
              <FilingCabinet defaultOpen={["addendum-0"]}>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-foreground font-display">
                    Witness Accounts
                  </h2>
                  <FilingCabinetControls />
                </div>
                {cryptid.testimonies.map((testimony, index) => {
                  const addendumLetter = String.fromCharCode(65 + index);
                  return (
                    <FilingDrawer
                      key={testimony._key}
                      value={`addendum-${index}`}
                      label={`Addendum ${addendumLetter}`}
                    >
                      <div className="flex flex-wrap gap-4 mb-4 text-sm">
                        <div>
                          <span className="text-muted-foreground">
                            Witness:
                          </span>{" "}
                          <span className="text-foreground font-medium">
                            {testimony.witness}
                          </span>
                        </div>
                        {testimony.date && (
                          <div>
                            <span className="text-muted-foreground">
                              Date:
                            </span>{" "}
                            <span className="text-foreground">
                              {testimony.date}
                            </span>
                          </div>
                        )}
                        {testimony.location && (
                          <div>
                            <span className="text-muted-foreground">
                              Location:
                            </span>{" "}
                            <span className="text-foreground">
                              {testimony.location}
                            </span>
                          </div>
                        )}
                      </div>
                      <p className="text-foreground/80 leading-relaxed italic border-l-2 border-primary pl-4">
                        &ldquo;{testimony.account}&rdquo;
                      </p>
                    </FilingDrawer>
                  );
                })}
              </FilingCabinet>
            </div>
          )}

          {/* Bureau Memo + Field Supply Drop */}
          <div className="mb-8 flex flex-col md:flex-row gap-10 items-start">
            {cryptid.bureauNotes && (
              <div className="flex-1 min-w-0 max-w-2xl">
                <BureauMemo
                  content={cryptid.bureauNotes}
                  cryptidName={cryptid.name}
                  caseNumber={caseNumber}
                />
              </div>
            )}
            <div className="shrink-0">
              <FieldSupplyDrop variant="detail" />
            </div>
          </div>

          {/* Inline conversion: file a sighting for THIS cryptid */}
          <ReportSightingCTA
            cryptidName={cryptid.name}
            cryptidSlug={cryptid.slug?.current}
          />

          {/* Related Cryptids */}
          {relatedCryptids.filter((r) => r.gridImage).length > 0 && (
            <div className="mb-8 border-t border-border pt-8">
              <h2 className="text-xl font-bold text-foreground font-display mb-6">
                Related Case Files
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {relatedCryptids
                  .filter((related) => related.gridImage)
                  .map((related) => {
                    const relatedImageUrl = urlFor(related.gridImage!)
                      .width(400)
                      .height(400)
                      .auto("format")
                      .url();
                    return (
                      <Link
                        key={related._id}
                        href={`/cryptid/${related.slug?.current}`}
                        className="group"
                      >
                        <Card className="border-2 border-border hover:border-bureau-border hover:-translate-y-[3px] hover:shadow-[0_6px_20px_rgba(42,42,42,0.12)] transition-all duration-200 ease-out overflow-hidden">
                          <div className="relative aspect-square overflow-hidden">
                            <Image
                              src={relatedImageUrl}
                              alt={related.name}
                              fill
                              sizes="(max-width: 640px) 50vw, 200px"
                              className="object-cover object-top transition-transform group-hover:scale-105 sepia-light"
                            />
                          </div>
                          <CardContent className="p-4">
                            <h3 className="font-bold text-foreground group-hover:text-primary transition-colors">
                              {related.name}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                              {related.location}
                            </p>
                          </CardContent>
                        </Card>
                      </Link>
                    );
                  })}
              </div>
            </div>
          )}

          {/* Cross-link to the Anomalies Desk: files from the same states */}
          {nearbyAnomalies.length > 0 && (
            <div className="mb-8 border-t border-border pt-8">
              <h2 className="text-xl font-bold text-foreground font-display mb-4">
                Nearby on the Anomalies Desk
              </h2>
              <ul role="list" className="divide-y divide-border border-y border-border">
                {nearbyAnomalies.map((a) => (
                  <li key={a._id}>
                    <Link
                      href={`/anomaly/${a.slug.current}`}
                      className="group flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3"
                    >
                      <span className="font-bold text-foreground group-hover:text-primary transition-colors">
                        {a.name}
                      </span>
                      <span className="font-typewriter text-xs tracking-type uppercase text-muted-foreground">
                        {a.anomalyType.replace("/", " / ")}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Sibling files from its lowest-numbered standing file */}
          <AlsoInStandingFile files={standingFiles} />

          {/* Bulletins that reference this case file */}
          <BulletinRefList
            heading="Referenced in Bureau Bulletins"
            bulletins={referencingBulletins}
          />

          {/* Source Documents — quiet citations list */}
          <CaseSources sources={cryptid.sources} />

          {/* Share */}
          <div className="mb-8 border-t border-border pt-6">
            <DeferredMount minHeight={56}>
              <ShareButtons title={cryptid.name} />
            </DeferredMount>
          </div>

          {/* Newsletter Signup - compact strip */}
          <div className="mb-8 border-t border-border pt-8">
            <DeferredMount minHeight={140}>
              <NewsletterSignup variant="compact" />
            </DeferredMount>
          </div>
        </div>
      </main>

      <BackToTop />
      <Footer />
    </div>
  );
}
