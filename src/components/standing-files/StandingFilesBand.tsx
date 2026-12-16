import Link from "next/link";
import { StandingFileCard } from "./StandingFileCard";
import { STANDING_FILES_PATH, WHAT_IS_A_STANDING_FILE, isOpen } from "@/lib/standingFiles";
import type { SanityStandingFileListItem } from "@/types/sanity";

/**
 * Homepage band for standing files: a Filing Green plate (same stock as the
 * Events Directory) that sits between the Anomalies Desk and the rest of the
 * page. Lists every standing file by number; renders nothing until at least
 * one exists in Sanity, so the homepage is unchanged before launch.
 */
export function StandingFilesBand({ files }: { files: SanityStandingFileListItem[] }) {
  if (files.length === 0) return null;

  const openCount = files.filter((f) => isOpen(f.status)).length;
  const preparing = files.length - openCount;

  return (
    <section
      className="plate-stock plate-green relative overflow-hidden border-b border-border bg-primary text-bureau-manila-light paper-texture"
      aria-labelledby="standing-files-heading"
    >
      <div className="relative z-[2] max-w-6xl mx-auto px-6 lg:px-8 pt-12 pb-12 lg:pt-16 lg:pb-14">
        <p className="flex items-center gap-3.5 mb-4.5 font-typewriter text-xs tracking-eyebrow uppercase text-bureau-green-pale">
          <span className="block w-10 h-px bg-current opacity-70" aria-hidden="true" />
          Standing Files
        </p>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:gap-14 lg:items-end mb-10">
          <div>
            <h2
              id="standing-files-heading"
              className="font-display font-bold text-hero leading-none tracking-tight text-bureau-paper text-balance max-w-[18ch] mb-6"
            >
              Some stories are filed together for a reason.
            </h2>
            <p className="font-sans text-base leading-relaxed text-bureau-manila-light max-w-[54ch]">
              The drawers sort by county. The Desk sorts by kind. Standing files gather the cases
              that carry the same old warning, so they can be read side by side.
            </p>
          </div>
          <p className="pt-3.5 border-t border-dashed border-bureau-manila-light/35 font-typewriter text-sm tracking-type text-bureau-paper">
            <span className="font-display font-bold text-2xl mr-1 tabular-nums">{openCount}</span>{" "}
            standing {openCount === 1 ? "file" : "files"} open.
            {preparing > 0 && (
              <span className="block text-bureau-manila-light">{preparing} in preparation.</span>
            )}
          </p>
        </div>

        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
          {files.map((file) => (
            <li key={file._id} className="flex">
              <div className="flex w-full [&>*]:w-full">
                <StandingFileCard file={file} surface="plate" />
              </div>
            </li>
          ))}
        </ul>

        <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
          <Link
            href={STANDING_FILES_PATH}
            className="stamp-btn text-xs sm:text-sm px-5.5 py-3 text-bureau-paper"
            style={{ "--stamp-rot": "-1.5deg" } as React.CSSProperties}
          >
            <span style={{ filter: "url(#__svg-stamp-texture)" }}>
              Open the Standing Files
              <span aria-hidden="true">{" →"}</span>
            </span>
          </Link>
          <Link
            href={WHAT_IS_A_STANDING_FILE}
            className="font-typewriter text-xs tracking-type text-bureau-manila-light border-b border-dotted border-bureau-manila-light/60 hover:border-solid"
          >
            What is a standing file?
          </Link>
        </div>
      </div>
    </section>
  );
}
