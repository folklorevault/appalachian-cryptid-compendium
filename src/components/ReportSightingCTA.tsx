import Link from "next/link";
import { Stamp } from "@/components/Stamp";
import { FileText, ArrowRight } from "lucide-react";

interface ReportSightingCTAProps {
  /** Omit for the general (homepage) version of the CTA. */
  cryptidName?: string;
  cryptidSlug?: string;
  /** "plain" is a flat row without the paper form, for the foot of a case file. */
  variant?: "form" | "plain";
}

export const ReportSightingCTA = ({ cryptidName, cryptidSlug, variant = "form" }: ReportSightingCTAProps) => {
  const reportHref = cryptidName && cryptidSlug
    ? `/report?cryptid=${encodeURIComponent(cryptidName)}`
    : "/report";
  const heading = cryptidName ? `Have you seen the ${cryptidName}?` : "Seen something you can’t explain?";

  if (variant === "plain") {
    return (
      <aside
        aria-labelledby="report-cta-heading"
        className="flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between sm:gap-10"
      >
        <div className="min-w-0">
          <h2 id="report-cta-heading" className="font-display font-bold text-xl leading-tight text-foreground">
            {heading}
          </h2>
          <p className="mt-1.5 text-base leading-relaxed text-muted-foreground">
            Anonymous reports welcome. Only what you saw is required.
          </p>
        </div>
        <Link
          href={reportHref}
          className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-sm border-2 border-primary px-5 font-display font-bold text-sm uppercase tracking-type text-primary no-underline hover:bg-primary/10 active:bg-primary/20 transition-colors"
        >
          File report <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </aside>
    );
  }

  return (
    <aside aria-labelledby="report-cta-heading" className="my-10">
      <div className="relative" style={{ transform: "rotate(-0.3deg)" }}>
        <div className="paper-clip" aria-hidden="true" />

        <div className="memo-paper border border-border/40 rounded-sm p-6 pt-7 pl-10 relative overflow-hidden">
          <div className="hole-punch" style={{ top: "30px" }} aria-hidden="true" />
          <div className="hole-punch" style={{ top: "50%", transform: "translateY(-50%)" }} aria-hidden="true" />
          <div className="hole-punch" style={{ bottom: "30px" }} aria-hidden="true" />

          <div className="flex flex-col sm:flex-row sm:items-center gap-5 relative z-2">
            <div className="shrink-0">
              <div className="w-12 h-12 rounded-sm border-2 border-bureau-border bg-muted/30 flex items-center justify-center">
                <FileText className="h-6 w-6 text-foreground/70" aria-hidden="true" />
              </div>
            </div>

            <div className="flex-1 min-w-0">
              <div className="text-tag uppercase tracking-eyebrow text-muted-foreground font-typewriter mb-1">
                Witness Report Requested
              </div>
              <h2 id="report-cta-heading" className="text-lg sm:text-xl font-bold text-foreground font-display leading-tight">
                {heading}
              </h2>
              <p className="text-sm text-muted-foreground mt-1.5 font-typewriter">
                File a sighting with the Bureau. Anonymous reports welcome — only what you saw is required; name and email are optional.
              </p>
            </div>

            {/* Action column — stamp, button, and form ref sit in flow so none can collide.
                On mobile the stamp pins to the top-right beside the icon instead. */}
            <div className="shrink-0 flex items-end justify-between gap-3 sm:flex-col sm:items-end">
              <div className="max-sm:absolute max-sm:top-0 max-sm:right-0" aria-hidden="true">
                <Stamp
                  text="Field Inquiry"
                  variant="primary"
                  rotation={-6}
                  className="text-tag px-2 py-0.5 opacity-70"
                />
              </div>
              <Link
                href={reportHref}
                className="inline-flex items-center gap-2 px-5 py-2.5 border-[3px] border-primary rounded-sm font-bold uppercase tracking-widest text-xs font-display text-primary shadow-[inset_0_0_0_1.5px_hsl(var(--primary))] hover:bg-primary/10 active:bg-primary/20 transition-colors duration-200 whitespace-nowrap"
                style={{ transform: "rotate(-1deg)" }}
              >
                <span className="flex items-center gap-1.5" style={{ filter: "url(#__svg-stamp-texture)" }}>
                  File Report
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
              <div className="memo-form-ref text-right">
                Form No. ACD-12<br />
                Citizen Tipline
              </div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};
