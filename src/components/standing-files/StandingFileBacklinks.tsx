import Link from "next/link";
import {
  FILED_CARD,
  caseFilePath,
  standingFilePath,
  topicOf,
} from "@/lib/standingFiles";
import type { StandingFileBacklink } from "@/types/sanity";

/**
 * Manila tabs above a case file's title, one per open standing file that
 * gathers it: "Cross-referenced in Standing File SF-001: Does Bigfoot Live
 * in Appalachia?". The link text is the hub's title (its topic), never a
 * creature name, so the hub stays the page for the umbrella question.
 */
export function CrossReferenceTabs({ files }: { files: StandingFileBacklink[] }) {
  if (files.length === 0) return null;
  return (
    <div className="flex flex-col items-start gap-2 mb-6">
      {files.map((file) => (
        <Link
          key={file._id}
          href={standingFilePath(file.slug)}
          className="group inline-flex flex-wrap items-baseline gap-x-3 gap-y-1 rounded-sm border border-bureau-border border-l-[6px] border-l-primary bg-bureau-manila px-4 py-2.5 text-bureau-ink no-underline shadow-offset hover:shadow-offset-hover transition-shadow"
        >
          <span className="font-typewriter text-xs tracking-eyebrow uppercase">Cross-referenced in</span>
          <span className="font-display font-bold text-base leading-snug group-hover:underline underline-offset-4">
            Standing File {file.sfNumber}: {file.title} <span aria-hidden="true">→</span>
          </span>
        </Link>
      ))}
    </div>
  );
}

/**
 * Row at the foot of a case file: up to three other files from its
 * lowest-numbered standing file, and a link to see them all. The heading
 * uses the hub's topic wording ("More Appalachian Bigfoot files").
 */
export function AlsoInStandingFile({ files }: { files: StandingFileBacklink[] }) {
  const file = files[0];
  if (!file || file.siblings.length === 0) return null;
  const topic = topicOf(file);

  return (
    <section aria-labelledby="also-in-standing-file" className="mb-8 border-t border-border pt-8">
      <div className="flex flex-wrap items-baseline justify-between gap-3 mb-5">
        <div>
          <p className="font-typewriter text-xs tracking-eyebrow uppercase text-muted-foreground mb-1">
            Also in Standing File {file.sfNumber}
          </p>
          <h2 id="also-in-standing-file" className="font-display font-bold text-xl text-foreground">
            More {topic} files
          </h2>
        </div>
        <Link
          href={standingFilePath(file.slug)}
          className="font-typewriter text-xs tracking-label uppercase text-primary border-b border-dotted border-primary/60 hover:border-solid"
        >
          See all {file.fileCount} files <span aria-hidden="true">→</span>
        </Link>
      </div>
      <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {file.siblings.map((s) => (
          <li key={s._id} className="flex">
            <Link
              href={caseFilePath(s.type, s.slug)}
              className={`${FILED_CARD} group flex w-full flex-col gap-1.5 p-5 no-underline hover:shadow-offset-hover`}
            >
              <span className="font-typewriter text-xs tracking-eyebrow uppercase text-muted-foreground">
                {s.type === "anomaly" ? "Anomaly" : "Cryptid"}
                {s.kind ? ` · ${s.kind}` : ""}
              </span>
              <span className="font-display font-bold text-xl leading-tight text-foreground group-hover:text-primary transition-colors">
                {s.name}
              </span>
              <span className="mt-auto pt-1 font-typewriter text-xs tracking-label uppercase text-primary">
                Open case file <span aria-hidden="true">→</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
