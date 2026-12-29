import type { SanitySource } from "@/types/sanity";

/** Only render http(s) links — Sanity's url type validates this in the
 *  studio, but API writes can skip validation. */
export function safeSourceUrl(url?: string): string | undefined {
  if (!url) return undefined;
  return /^https?:\/\//i.test(url.trim()) ? url.trim() : undefined;
}

/**
 * "Source Documents" — a quiet citations list at the foot of a case file
 * (cryptid + anomaly detail pages). Deliberately understated: typewriter
 * eyebrow with a dashed rule, small numbered entries, muted meta.
 * Renders nothing when the file has no sources.
 */
export function CaseSources({ sources }: { sources?: SanitySource[] }) {
  const entries = sources?.filter((s) => s?.title) ?? [];
  if (entries.length === 0) return null;

  return (
    <section aria-labelledby="source-documents-heading" className="mb-8 pt-8">
      <h2
        id="source-documents-heading"
        className="flex items-center gap-3.5 mb-4 font-typewriter text-xs tracking-eyebrow uppercase text-muted-foreground"
      >
        Source Documents
        <span
          className="flex-1 border-t border-dashed border-border"
          aria-hidden="true"
        />
      </h2>
      <ol className="max-w-2xl lg:max-w-none lg:columns-2 lg:gap-x-12">
        {entries.map((source, i) => {
          const href = safeSourceUrl(source.url);
          const meta = [source.author, source.date].filter(Boolean).join(", ");
          return (
            <li key={source._key ?? i} className="mb-2.5 flex break-inside-avoid gap-3 text-sm leading-relaxed">
              <span
                className="shrink-0 w-6 font-typewriter text-caption tracking-type text-muted-foreground pt-0.5"
                aria-hidden="true"
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0">
                <p className="text-foreground/85">
                  {href ? (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="italic underline decoration-foreground/25 underline-offset-2 hover:text-primary hover:decoration-primary transition-colors break-words"
                    >
                      {source.title}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  ) : (
                    <cite>{source.title}</cite>
                  )}
                  {meta && <span className="text-muted-foreground"> — {meta}</span>}
                </p>
                {source.note && (
                  <p className="text-xs text-muted-foreground">{source.note}</p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
