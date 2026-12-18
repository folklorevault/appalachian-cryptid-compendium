import Link from "next/link";
import {
  WHAT_IS_A_STANDING_FILE,
  isOpen,
  standingFilePath,
} from "@/lib/standingFiles";
import type { SanityStandingFileListItem } from "@/types/sanity";

/** How many case file names a row lists before "+ N more". */
const MEMBERS_SHOWN = 4;

/**
 * Homepage strip for standing files: one slim row per open file, between the
 * editorial row and the Case Drawers. It sits outside the drawers on purpose:
 * a standing file can gather cryptids, anomalies or both, so it belongs to
 * neither collection. Renders nothing until at least one file is open.
 */
export function StandingFilesStrip({ files }: { files: SanityStandingFileListItem[] }) {
  const open = files.filter((f) => isOpen(f.status));
  if (open.length === 0) return null;
  const preparing = files.length - open.length;

  return (
    <section className="border-b border-border" aria-labelledby="standing-files-heading">
      <div className="max-w-6xl mx-auto px-6 lg:px-8 py-6">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 mb-3">
          <h2
            id="standing-files-heading"
            className="font-typewriter text-xs tracking-eyebrow uppercase text-muted-foreground"
          >
            Standing Files
          </h2>
          {preparing > 0 && (
            <p className="font-typewriter text-caption tracking-type text-muted-foreground">
              {preparing} in preparation
            </p>
          )}
        </div>

        <ul className="divide-y divide-border overflow-hidden rounded-sm border border-border bg-card text-card-foreground">
          {open.map((file, i) => {
            const shown = file.members.slice(0, MEMBERS_SHOWN);
            const more = file.members.length - shown.length;
            return (
              <li
                key={file._id}
                className="group relative flex flex-col items-stretch transition-colors sm:flex-row hover:bg-muted/50 focus-within:bg-muted/50"
              >
                <div className="plate-stock plate-green flex shrink-0 items-center bg-primary px-4 py-2 text-bureau-paper sm:w-32 sm:justify-center sm:py-4">
                  <span className="font-typewriter text-sm font-bold tracking-label uppercase tabular-nums">
                    {file.sfNumber}
                  </span>
                </div>

                <div className="flex flex-1 flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 sm:px-6">
                  <div className="min-w-0 flex-1 basis-64">
                    {/* The title carries the link (anchor text = the file's name);
                        its ::after stretches the hit area over the whole row. */}
                    <Link
                      href={standingFilePath(file.slug)}
                      className="block font-display text-xl font-bold leading-snug text-foreground outline-none after:absolute after:inset-0 group-hover:text-primary focus-visible:text-primary focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset"
                    >
                      {file.title}
                    </Link>
                    {shown.length > 0 && (
                      <p className="mt-0.5 text-sm text-muted-foreground">
                        {shown.join(" · ")}
                        {more > 0 && ` · + ${more} more`}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col items-start gap-1 sm:items-end">
                    <span
                      aria-hidden="true"
                      className="whitespace-nowrap font-typewriter text-xs tracking-type text-primary"
                    >
                      Open the file{" "}
                      <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
                    </span>
                    {/* Once per strip, not per row. Lifted above the row's stretched
                        link so it stays its own click target. */}
                    {i === 0 && (
                      <Link
                        href={WHAT_IS_A_STANDING_FILE}
                        className="relative z-10 whitespace-nowrap font-typewriter text-xs tracking-type text-muted-foreground border-b border-dotted border-current hover:border-solid hover:text-foreground"
                      >
                        What is a standing file?
                      </Link>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
