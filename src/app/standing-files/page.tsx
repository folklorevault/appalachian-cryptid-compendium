import type { Metadata } from "next";
import { fetchStandingFiles } from "@/lib/sanity/fetchers";
import { StandingFileCard } from "@/components/standing-files/StandingFileCard";
import { Footer } from "@/components/Footer";
import { StructuredData, createBreadcrumbSchema } from "@/components/StructuredData";
import { SHARE_IMAGE } from "@/lib/share-image";
import { isOpen } from "@/lib/standingFiles";

const description =
  "The Bureau's standing files: evergreen reviews that gather Appalachian case files around one question, revised as new reports, events and records come in.";

export const metadata: Metadata = {
  title: "Standing Files",
  description,
  alternates: { canonical: "/standing-files" },
  openGraph: {
    title: "Standing Files | Appalachian Cryptid Field Guide",
    description,
    url: "https://appalachiancryptid.com/standing-files",
    images: [SHARE_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Standing Files | Appalachian Cryptid Field Guide",
    description,
    images: [SHARE_IMAGE],
  },
};

export default async function StandingFilesIndexPage() {
  const files = await fetchStandingFiles();
  const openCount = files.filter((f) => isOpen(f.status)).length;

  return (
    <div className="min-h-screen bg-background paper-texture">
      <StructuredData
        type="breadcrumb"
        data={createBreadcrumbSchema([
          { name: "Field Guide", url: "/" },
          { name: "Standing Files" },
        ])}
      />
      <main id="main-content">
        <section className="relative py-20 px-6 lg:py-24 lg:px-8 text-center overflow-hidden">
          <div className="absolute inset-0 bg-linear-to-b from-primary/5 to-transparent pointer-events-none" />
          <div className="relative z-10 max-w-3xl mx-auto space-y-4">
            <div className="flex items-center justify-center gap-3.5 mb-6">
              <span className="block w-10 h-px bg-border" aria-hidden="true" />
              <span className="font-typewriter text-xs tracking-eyebrow uppercase text-bureau-ink-muted">
                Bureau of Appalachian Cryptid Documentation ◆ Standing Files
              </span>
              <span className="block w-10 h-px bg-border" aria-hidden="true" />
            </div>
            <h1 className="font-display font-bold text-foreground leading-tight text-hero">
              Standing Files
            </h1>
            <p className="text-base text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Some stories are filed together for a reason. Each standing file gathers the case
              files that answer the same old question, so they can be read side by side.
            </p>
            {files.length > 0 && (
              <p className="font-typewriter text-xs tracking-type text-bureau-ink-muted">
                {openCount} open · {files.length - openCount} in preparation
              </p>
            )}
          </div>
        </section>

        <section aria-labelledby="all-files-heading" className="max-w-6xl mx-auto px-6 lg:px-8 pb-12">
          {/* Hidden: gives the cards' h3 titles a parent h2 for screen readers. */}
          <h2 id="all-files-heading" className="sr-only">All standing files</h2>
          {files.length > 0 ? (
            <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {files.map((file) => (
                <li key={file._id} className="flex [&>*]:w-full">
                  <StandingFileCard file={file} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-center font-typewriter text-sm tracking-type text-muted-foreground">
              The first standing file is being prepared for release.
            </p>
          )}
        </section>

        <section
          id="what-is-a-standing-file"
          aria-labelledby="what-is-heading"
          className="scroll-mt-24 max-w-3xl mx-auto px-6 lg:px-8 pb-20"
        >
          <div className="border-t-2 border-foreground/70 pt-6">
            <h2 id="what-is-heading" className="font-display font-bold text-xl text-foreground mb-3">
              What is a standing file?
            </h2>
            <div className="space-y-4 text-base leading-relaxed text-foreground/90">
              <p>
                The Case Drawers sort by where. The Anomalies Desk sorts by kind. Standing files
                sort by why. Each one takes a question people keep asking, gathers the case files
                that answer it, and sets out what the Bureau makes of them.
              </p>
              <p>
                A standing file is never finished. When a case file joins it, a festival is
                announced or the record turns up something new, the file is revised in place. The
                date it last changed is on the tape at the top, marked Rev.
              </p>
              <p>
                Standing files are numbered SF-001, SF-002 and so on. They are not bulletins:
                bulletins are dated and stay as filed. When a new standing file opens, a short
                bulletin announces it and points here.
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
