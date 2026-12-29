import Image from "next/image";
import Link from "next/link";
import { urlFor } from "@/lib/sanity/image";
import { ACROSS_APPALACHIA, shortPlace, stateName } from "@/lib/states";
import type { SanityAnomalyListItem, SanityCryptidListItem } from "@/types/sanity";

interface AlsoOnFileProps {
  /** States the current case file is filed under. */
  states?: string[];
  cryptids: SanityCryptidListItem[];
  anomalies: SanityAnomalyListItem[];
}

/**
 * Related files at the foot of a cryptid case file: neighboring cryptids as
 * thumbnail rows, with same-state anomalies on an ink plate beside them.
 *
 * Related cryptids are ranked by state but can also match on classification or
 * tags, so the heading names a state only when every file shown is from it.
 */
export function AlsoOnFile({ states, cryptids, anomalies }: AlsoOnFileProps) {
  const pictured = cryptids.filter((c) => c.gridImage);
  if (pictured.length === 0 && anomalies.length === 0) return null;

  const sharedState = states?.find(
    (code) =>
      code !== ACROSS_APPALACHIA &&
      pictured.every((c) => c.states?.includes(code)) &&
      anomalies.every((a) => a.region === code)
  );
  const paired = pictured.length > 0 && anomalies.length > 0;

  return (
    <section aria-labelledby="also-on-file" className="mt-14 mb-8">
      <h2 id="also-on-file" className="mb-5 font-display font-bold text-xl text-foreground">
        {sharedState ? `Also on file in ${stateName(sharedState)}` : "Related Case Files"}
      </h2>

      <div className={paired ? "grid gap-7 lg:grid-cols-[minmax(0,5fr)_minmax(0,3fr)]" : undefined}>
        {pictured.length > 0 && (
          <ul
            role="list"
            className={`grid content-start gap-5 sm:grid-cols-2 ${paired ? "" : "lg:grid-cols-4"}`}
          >
            {pictured.map((c) => (
              <li key={c._id}>
                <Link
                  href={`/cryptid/${c.slug.current}`}
                  className="group flex items-center gap-4 no-underline"
                >
                  <span className="relative block size-28 shrink-0 overflow-hidden rounded-sm">
                    <Image
                      src={urlFor(c.gridImage!).width(240).height(240).auto("format").url()}
                      alt=""
                      fill
                      sizes="112px"
                      className="object-cover object-top sepia-light motion-safe:transition-transform motion-safe:group-hover:scale-105"
                    />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-bold leading-snug text-foreground group-hover:text-primary transition-colors">
                      {c.name}
                    </span>
                    <span className="mt-1 block text-sm text-muted-foreground">
                      {shortPlace(c.location, c.states)}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}

        {anomalies.length > 0 && (
          <div className="plate-stock plate-ink self-start rounded-sm bg-bureau-ink px-7 pt-6 pb-3.5 text-bureau-manila-light">
            <h3 className="mb-3 font-display font-bold text-xl text-bureau-rust-ink">
              From the Anomalies Desk
            </h3>
            <ul role="list">
              {anomalies.map((a) => (
                <li key={a._id} className="border-t border-bureau-manila-light/20">
                  <Link
                    href={`/anomaly/${a.slug.current}`}
                    className="group flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 py-3 no-underline"
                  >
                    <span className="font-bold leading-snug text-bureau-paper underline-offset-4 group-hover:underline">
                      {a.name}
                    </span>
                    <span className="font-typewriter text-xs tracking-type text-bureau-rust-ink">
                      {a.anomalyType.replace("/", " / ")}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/anomalies" className="group inline-block py-2.5 font-typewriter text-sm tracking-type">
              <span className="border-b border-dotted border-bureau-manila-light/60 group-hover:border-solid">
                All anomalies <span aria-hidden="true">→</span>
              </span>
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
