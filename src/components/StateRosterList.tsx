import Link from "next/link";
import { shortPlace, stateName } from "@/lib/states";
import type { StateRoster } from "@/types/sanity";

const plural = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`;

/** "9 creature files and 3 anomaly files", leaving out a side with none. */
export function rosterCount({ cryptids, anomalies }: StateRoster) {
  return [
    cryptids.length > 0 && plural(cryptids.length, "creature file", "creature files"),
    anomalies.length > 0 && plural(anomalies.length, "anomaly file", "anomaly files"),
  ]
    .filter(Boolean)
    .join(" and ");
}

function RosterRow({
  href,
  name,
  place,
  note,
}: {
  href: string;
  name: string;
  place: string;
  note: string;
}) {
  return (
    <li>
      <Link
        href={href}
        className="group flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 py-2.5 no-underline"
      >
        <span className="font-display font-bold text-base leading-snug text-foreground group-hover:text-primary transition-colors">
          {name}
        </span>
        <span className="font-typewriter text-xs tracking-type text-bureau-ink-muted">
          {note}
        </span>
        <span className="basis-full text-sm text-muted-foreground">{place}</span>
      </Link>
    </li>
  );
}

const listClass =
  "divide-y divide-dotted divide-foreground/30 border-y border-dotted border-foreground/30";

/**
 * Everything on file in one state, at the foot of a "State Files" bulletin.
 * Built from the case files' own state tags, so a newly published file joins
 * the list and the count without anyone editing the bulletin.
 */
export function StateRosterList({ state, roster }: { state: string; roster: StateRoster }) {
  const { cryptids, anomalies } = roster;
  if (cryptids.length === 0 && anomalies.length === 0) return null;

  return (
    <section
      id="files-on-record"
      aria-labelledby="files-on-record-heading"
      className="mt-10 scroll-mt-24 border-t border-border pt-8"
    >
      <h2
        id="files-on-record-heading"
        className="font-display font-bold text-xl text-foreground"
      >
        Files on Record in {stateName(state)}
      </h2>
      <p className="mt-1 mb-4 font-typewriter text-xs tracking-type text-bureau-ink-muted">
        {rosterCount(roster)}. Updated as files are opened.
      </p>

      {cryptids.length > 0 && (
        <ul role="list" className={listClass}>
          {cryptids.map((c) => (
            <RosterRow
              key={c._id}
              href={`/cryptid/${c.slug.current}`}
              name={c.name}
              place={shortPlace(c.location, c.states)}
              note={`Danger: ${c.dangerLevel}`}
            />
          ))}
        </ul>
      )}

      {anomalies.length > 0 && (
        <>
          <h3 className="mt-6 mb-2 font-display font-bold text-lg text-foreground">
            From the Anomalies Desk
          </h3>
          <ul role="list" className={listClass}>
            {anomalies.map((a) => (
              <RosterRow
                key={a._id}
                href={`/anomaly/${a.slug.current}`}
                name={a.name}
                place={shortPlace(a.location, [state])}
                note={a.anomalyType.replace("/", " / ")}
              />
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
