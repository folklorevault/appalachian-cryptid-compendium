import type { Metadata } from "next";
import Link from "next/link";
import {
  fetchCryptids,
  fetchBulletins,
  fetchAnomalies,
  fetchHomepageAnomaliesDesk,
  fetchStandingFiles,
} from "@/lib/sanity/fetchers";
import { CryptidCaseFileIndex } from "@/components/CryptidCaseFileIndex";
import { CryptidFilters } from "@/components/CryptidFilters";
import { NewsletterSignup } from "@/components/NewsletterSignup";
import { DeferredMount } from "@/components/DeferredMount";
import { FeaturedCryptid } from "@/components/FeaturedCryptid";
import { BulletinTeaser } from "@/components/BulletinTeaser";
import { SightingsMapTeaser } from "@/components/SightingsMapTeaser";
import { AnomaliesDeskBand } from "@/components/AnomaliesDeskBand";
import { StandingFilesStrip } from "@/components/standing-files/StandingFilesStrip";
import { ReportSightingCTA } from "@/components/ReportSightingCTA";
import { Footer } from "@/components/Footer";
import {
  StructuredData,
  createCollectionPageSchema,
} from "@/components/StructuredData";

export const metadata: Metadata = {
  title: "Appalachian Cryptid Field Guide — Creatures of the Mountains & the American South",
  description:
    "Field guide to the cryptids, monsters, and unexplained mysteries of Appalachia and the American South — case files documented by the Bureau.",
  alternates: {
    canonical: "/",
  },
};

export default async function Home() {
  const [cryptids, bulletins, anomalies, anomaliesDesk, standingFiles] = await Promise.all([
    fetchCryptids(),
    fetchBulletins(),
    fetchAnomalies(),
    fetchHomepageAnomaliesDesk(),
    fetchStandingFiles(),
  ]);

  const featuredCryptid =
    cryptids.find((c) => c.featured) ?? cryptids[0] ?? null;

  return (
    <div className="min-h-screen bg-background paper-texture">
      {/* Every case file, in the initial HTML — the drawers only render the
          first six until a visitor opens more */}
      <StructuredData type="collection" data={createCollectionPageSchema(cryptids)} />
      <main id="main-content">

        {/* ── Hero ─────────────────────────────────────────────────── */}
        <section className="relative py-16 px-6 lg:py-20 lg:px-8 text-center overflow-hidden border-b border-border">
          {/* Subtle top gradient */}
          <div
            className="absolute inset-0 pointer-events-none"
            aria-hidden="true"
            style={{
              background:
                "linear-gradient(to bottom, hsla(152 35% 28% / 0.04), transparent 70%)",
            }}
          />

          <div className="relative z-10 max-w-3xl mx-auto">
            {/* Classification label */}
            <div className="flex items-center justify-center gap-3.5 mb-6" aria-hidden="true">
              <span className="block w-10 h-px bg-border" />
              <span className="font-typewriter text-xs tracking-eyebrow uppercase text-bureau-ink-muted">
                Appalachian Cryptid Division — Working Document
              </span>
              <span className="block w-10 h-px bg-border" />
            </div>

            {/* Heading */}
            <h1 className="font-display font-bold text-foreground leading-[1.08] tracking-tight mb-6 text-hero text-balance">
              Creatures of the Mountains
              <br />
              <span className="text-primary block">and the American South</span>
            </h1>

            {/* SEO description */}
            <p className="font-sans text-base text-muted-foreground leading-relaxed max-w-[520px] mx-auto mb-2">
              The <strong className="text-foreground font-semibold">Appalachian Cryptid Field Guide</strong> documents cryptids, monsters, unexplained mysteries and lore from the hollers of{" "}
              <strong className="text-foreground font-semibold">West Virginia</strong>,{" "}
              <strong className="text-foreground font-semibold">Tennessee</strong>,{" "}
              <strong className="text-foreground font-semibold">Virginia</strong>,{" "}
              <strong className="text-foreground font-semibold">North Carolina</strong> and the greater American South.
            </p>

            {/* Typewriter tagline */}
            <p className="font-typewriter text-xs text-bureau-ink-muted tracking-wider mb-10">
              Each entry is documented, cross-referenced, and filed.
            </p>

            {/* Quick links: one stamped primary action + typed index line */}
            <div className="flex flex-col items-center gap-4.5">
              <Link
                href="#field-guide"
                className="stamp-btn text-base px-7 py-3 text-bureau-stamp-ink"
                style={{ "--stamp-rot": "-2deg" } as React.CSSProperties}
              >
                <span
                  className="flex items-center gap-2"
                  style={{ filter: "url(#__svg-stamp-texture)" }}
                >
                  <span aria-hidden="true" className="text-caption tracking-normal">
                    ★
                  </span>
                  Explore the Guide
                  <span aria-hidden="true" className="text-caption tracking-normal">
                    ★
                  </span>
                </span>
              </Link>
              <p className="font-typewriter text-xs tracking-type text-bureau-ink-muted">
                <span aria-hidden="true">Also on file: </span>
                <Link
                  href="/map"
                  className="whitespace-nowrap text-primary border-b border-dotted border-primary/60 hover:border-solid"
                >
                  Sightings Map
                </Link>
                <span aria-hidden="true" className="text-foreground/30 mx-2">
                  ·
                </span>
                <Link
                  href="/bulletins"
                  className="whitespace-nowrap text-primary border-b border-dotted border-primary/60 hover:border-solid"
                >
                  Bureau Bulletins
                </Link>
                <span aria-hidden="true" className="text-foreground/30 mx-2">
                  ·
                </span>
                <Link
                  href="/anomalies"
                  className="whitespace-nowrap text-primary border-b border-dotted border-primary/60 hover:border-solid"
                >
                  Anomalies Desk
                </Link>
              </p>
            </div>
          </div>
        </section>

        {/* ── Editorial Row: Featured Cryptid + Bulletin Teasers ────── */}
        {(featuredCryptid || bulletins.length > 0) && (
          <section className="border-b border-border" aria-label="Featured case file and recent bulletins">
            <div className="max-w-6xl mx-auto px-6 lg:px-8 py-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
                {featuredCryptid && (
                  <FeaturedCryptid cryptid={featuredCryptid} />
                )}
                {bulletins.length > 0 && (
                  <BulletinTeaser bulletins={bulletins} />
                )}
              </div>
            </div>
          </section>
        )}

        {/* ── Standing Files: cases gathered by question, cryptid or anomaly
            (outside the drawers on purpose; hidden until one is open) ─── */}
        <StandingFilesStrip files={standingFiles} />

        {/* ── Cryptid Directory ─────────────────────────────────────── */}
        <section
          id="field-guide"
          className="py-8 border-b border-border"
          aria-label="Cryptid directory"
        >
          <div className="max-w-6xl mx-auto px-6 lg:px-8 mb-6">
            <p className="font-typewriter text-tag tracking-label uppercase text-muted-foreground mb-1">
              Bureau Active Case Files — {cryptids.length} Entries
            </p>
            <h2 className="font-display font-bold text-2xl text-foreground">
              The Case Drawers
            </h2>
          </div>
          <CryptidFilters cryptids={cryptids} />
        </section>

        {/* ── Anomalies Desk: things without bodies, edited in Sanity ─ */}
        <AnomaliesDeskBand desk={anomaliesDesk} anomalies={anomalies} />

        {/* ── Sightings Map Teaser ──────────────────────────────────── */}
        <SightingsMapTeaser />

        {/* ── Witness path: the map shows reports; this is where you add yours ── */}
        <section className="px-6 lg:px-8" aria-label="Report a sighting">
          <div className="max-w-3xl mx-auto">
            <ReportSightingCTA />
          </div>
        </section>

        {/* ── Newsletter (the memo carries its own heading) ─────────── */}
        <section className="py-16 px-6 lg:py-20 lg:px-8 border-t border-border bg-card/50">
          <div className="max-w-6xl mx-auto">
            <DeferredMount minHeight={460} mobileMinHeight={590}>
              <NewsletterSignup />
            </DeferredMount>
          </div>
        </section>

        {/* ── Reference index: every case file A–Z, collapsed by default ─ */}
        <section className="py-10 px-6 lg:px-8 border-t border-border" aria-label="Complete case file index">
          <CryptidCaseFileIndex cryptids={cryptids} />
        </section>

      </main>

      <Footer />
    </div>
  );
}
