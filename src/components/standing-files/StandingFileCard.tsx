import Link from "next/link";
import { cn } from "@/lib/utils";
import { FILED_CARD, fileCountLabel, isOpen, standingFilePath } from "@/lib/standingFiles";
import type { SanityStandingFileListItem } from "@/types/sanity";

const MAX_MEMBERS = 4;

/** "Woodbooger · Tennessee Wildman · Booger Bear · Sheepsquatch", or "… · +3". */
function memberLine(members: string[]) {
  const shown = members.slice(0, MAX_MEMBERS);
  const rest = members.length - shown.length;
  return [...shown, ...(rest > 0 ? [`+${rest}`] : [])].join(" · ");
}

interface StandingFileCardProps {
  file: SanityStandingFileListItem;
  /**
   * "plate": on the Filing Green homepage band (cream card, pinned stock).
   * "paper": on an ordinary page (tokens follow Night Shift).
   */
  surface?: "plate" | "paper";
  /** Full card (summary and members) or the slim "Other standing files" card. */
  size?: "full" | "compact";
}

/**
 * One standing file as a card. Open files are cream filed cards that link to
 * the hub; in-preparation files are dashed outlines with no link, since they
 * have no page yet.
 */
export function StandingFileCard({ file, surface = "paper", size = "full" }: StandingFileCardProps) {
  const open = isOpen(file.status);
  const onPlate = surface === "plate";
  const meta = open
    ? `${file.sfNumber} · ${fileCountLabel(file.members.length)}`
    : `${file.sfNumber} · In preparation`;

  const label = (
    <p
      className={cn(
        "font-typewriter text-xs tracking-eyebrow uppercase",
        open
          ? onPlate
            ? "text-bureau-ink-muted"
            : "text-muted-foreground"
          : onPlate
            ? "text-bureau-green-pale"
            : "text-muted-foreground"
      )}
    >
      {meta}
    </p>
  );

  const title = (
    <h3
      className={cn(
        "font-display font-bold leading-tight text-balance",
        size === "full" ? "text-xl" : "text-lg",
        open && "group-hover:text-primary transition-colors"
      )}
    >
      {file.title}
    </h3>
  );

  const details = size === "full" && (
    <>
      <p className={cn("text-sm leading-relaxed", !open && onPlate && "text-bureau-manila-light")}>
        {file.summary}
      </p>
      {open && file.members.length > 0 && (
        <p
          className={cn(
            "font-typewriter text-xs tracking-type leading-relaxed",
            onPlate ? "text-bureau-ink-muted" : "text-muted-foreground"
          )}
        >
          {memberLine(file.members)}
        </p>
      )}
    </>
  );

  const pad = size === "full" ? "p-6 gap-3" : "p-4 gap-1.5";

  if (!open) {
    return (
      <div
        className={cn(
          "flex flex-col rounded-sm border-2 border-dashed",
          pad,
          onPlate
            ? "border-bureau-manila-light/45 text-bureau-paper"
            : "border-border text-muted-foreground opacity-80"
        )}
      >
        {label}
        {title}
        {details}
      </div>
    );
  }

  return (
    <Link
      href={standingFilePath(file.slug)}
      className={cn(
        "group flex flex-col no-underline hover:shadow-offset-hover",
        pad,
        onPlate
          ? "rounded-sm border-2 border-bureau-ink/70 bg-bureau-paper text-bureau-ink shadow-offset transition-shadow duration-200"
          : FILED_CARD
      )}
    >
      {label}
      {title}
      {details}
      {size === "full" && (
        <span className="mt-auto pt-1 font-typewriter text-xs tracking-label uppercase text-primary">
          Open the file <span aria-hidden="true">→</span>
        </span>
      )}
    </Link>
  );
}
