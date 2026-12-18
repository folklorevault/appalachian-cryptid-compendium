import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { formatEditionDates } from "@/lib/events";
import { stateName } from "@/lib/states";
import { DEFAULT_REPORT_PROMPT, FILED_CARD, caseFilePath } from "@/lib/standingFiles";
import type { SanityStandingFile, StandingFileEvent } from "@/types/sanity";

const sideLabel = "font-typewriter text-xs tracking-eyebrow uppercase text-muted-foreground";

/** "Contents of this drawer": the gathered case files as a dotted-rule list. */
export function DrawerContents({ entries }: { entries: SanityStandingFile["caseFiles"] }) {
  if (entries.length === 0) return null;
  return (
    <nav aria-labelledby="drawer-contents" className={`${FILED_CARD} p-5`}>
      <h2 id="drawer-contents" className={`${sideLabel} mb-3`}>
        Contents of this drawer
      </h2>
      <ol className="space-y-1">
        {entries.map((entry) => (
          <li key={entry._key}>
            <Link
              href={caseFilePath(entry.file._type, entry.file.slug)}
              className="block py-1.5 border-b border-dotted border-foreground/30 text-sm text-foreground no-underline hover:text-primary"
            >
              {entry.file.name}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}

interface EventsModuleProps {
  events: StandingFileEvent[];
  fallback: SanityStandingFile["eventsFallback"];
  /** First "Celebrates" value, e.g. "Bigfoot": names the box and the directory link. */
  legend?: string;
}

/**
 * Upcoming matching events, pulled live from Sanity. Off-season (nothing
 * upcoming) it lists the annual gatherings on record, with no dates. The page
 * revalidates daily, so a finished event drops off on its own.
 */
export function StandingFileEvents({ events, fallback = [], legend }: EventsModuleProps) {
  if (events.length === 0 && fallback.length === 0) return null;
  const upcoming = events.length > 0;
  const allHref = legend ? `/events?q=${encodeURIComponent(legend)}` : "/events";

  return (
    <section aria-labelledby="sf-events" className={`${FILED_CARD} p-5`}>
      <p className={`${sideLabel} mb-1`}>From the Events Directory</p>
      <h2 id="sf-events" className="font-display font-bold text-xl leading-tight text-foreground mb-4">
        {upcoming
          ? `Upcoming ${legend ? `${legend} ` : ""}gatherings`
          : "Annual gatherings on record"}
      </h2>

      {upcoming ? (
        <ul>
          {events.map((event) => (
            <li key={event._id} className="border-b border-dotted border-foreground/30 last:border-b-0">
              <Link href={`/events/${event.slug}`} className="group block py-3 no-underline">
                <span className="block font-typewriter text-xs tracking-type uppercase text-primary">
                  {formatEditionDates(event.next)}
                </span>
                <span className="block font-semibold text-foreground group-hover:text-primary transition-colors">
                  {event.name}
                </span>
                <span className="block text-sm text-muted-foreground">
                  {event.town}, {stateName(event.state)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <ul>
          {fallback.map((g) => (
            <li key={g._key} className="py-3 border-b border-dotted border-foreground/30 last:border-b-0">
              <span className="block font-semibold text-foreground">{g.name}</span>
              {(g.town || g.cadence) && (
                <span className="block text-sm text-muted-foreground">
                  {[g.town, g.cadence].filter(Boolean).join(" · ")}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}

      <Link
        href={allHref}
        className="inline-block mt-3 font-typewriter text-xs tracking-label uppercase text-primary border-b border-dotted border-primary/60 hover:border-solid"
      >
        All {legend ? `${legend} ` : "cryptid "}events <span aria-hidden="true">→</span>
      </Link>
    </section>
  );
}

/** The "Bureau Recommendation" memo, typewritten. */
export function Recommendations({ items }: { items?: string[] }) {
  if (!items || items.length === 0) return null;
  return (
    <section aria-labelledby="sf-recommendation" className="memo-paper rounded-sm border border-border/40 p-6">
      <h2 id="sf-recommendation" className={`${sideLabel} relative z-2 mb-3`}>
        Bureau Recommendation
      </h2>
      <ul className="relative z-2 list-disc pl-4.5 space-y-2.5 font-typewriter text-sm tracking-type leading-relaxed text-bureau-ink">
        {items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    </section>
  );
}

/** The forest-green File a Report card, headed with the topic's own prompt. */
export function ReportCard({ prompt }: { prompt?: string }) {
  return (
    <Link
      href="/report"
      className="plate-stock plate-green group flex flex-col gap-2 rounded-sm border-2 border-primary bg-primary p-5 text-primary-foreground no-underline shadow-offset hover:shadow-offset-hover transition-shadow"
    >
      <span className="font-typewriter text-xs tracking-eyebrow uppercase text-bureau-green-pale">
        Witness Report Requested
      </span>
      <span className="font-display font-bold text-xl leading-tight">
        {prompt?.trim() || DEFAULT_REPORT_PROMPT}
      </span>
      <span className="inline-flex items-center gap-1.5 font-typewriter text-xs tracking-label uppercase">
        File a report <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </span>
    </Link>
  );
}
