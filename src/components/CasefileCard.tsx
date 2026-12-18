import Image from "next/image";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, ArrowRight } from "lucide-react";
import { memo } from "react";
import { urlFor } from "@/lib/sanity/image";
import { LabelTape } from "@/components/EvidenceChip";
import { ACROSS_APPALACHIA, stateName } from "@/lib/states";
import type { SanityCryptidListItem, SanityAnomalyListItem } from "@/types/sanity";

type CasefileType = "cryptid" | "anomaly";

interface CasefileCardProps {
  type: CasefileType;
  data: SanityCryptidListItem | SanityAnomalyListItem;
  /** When true, loads image eagerly with high fetch priority (use for above-the-fold cards) */
  priority?: boolean;
}

export const CasefileCard = memo(({ type, data, priority = false }: CasefileCardProps) => {
  const {
    name,
    slug,
    location,
    description,
    gridImage,
  } = data;

  // Cryptids file by state (matches the homepage filter); anomalies still file by region.
  const states = type === "cryptid" ? (data as SanityCryptidListItem).states : undefined;
  const filingTag = states?.length
    ? states.map((code) => (code === ACROSS_APPALACHIA ? "Appalachia" : code)).join(" · ")
    : data.region;
  const filingTitle = states?.length ? states.map(stateName).join(", ") : undefined;

  // Bureau classification is a cryptid-only field; anomalies fall through
  const classification =
    type === "cryptid" ? (data as SanityCryptidListItem).classification : undefined;

  const linkTo = type === "cryptid" ? `/cryptid/${slug.current}` : `/anomaly/${slug.current}`;

  // A missing photo used to drop the whole card while the drawer counts still
  // included it. Keep the file and show an empty evidence mat instead.
  // The drawer crops to 3:2 so names and summaries stay scannable; Sanity
  // centres the crop on each image's hotspot, and the case file page keeps
  // the full illustration.
  const imageUrl = gridImage
    ? urlFor(gridImage).width(600).height(400).fit("crop").quality(60).auto("format").url()
    : null;
  const blurUrl = gridImage
    ? urlFor(gridImage).width(24).height(16).blur(12).quality(30).auto("format").url()
    : undefined;

  // File number based on slug
  const fileNumber = `${slug.current?.slice(0, 3).toUpperCase() || 'UNK'}-${String(slug.current?.length || 0).padStart(3, '0')}`;

  return (
    <Link href={linkTo} className="group">
      <Card className="overflow-hidden border-2 border-foreground/60 hover:border-foreground/80 hover:-translate-y-[2px] hover:shadow-[0_4px_12px_rgba(42,42,42,0.1)] transition-all duration-200 ease-out cursor-pointer bg-card">
        {/* Catalog tab header — decorative drawer chrome, hidden from the a11y tree */}
        <div
          className="bg-bureau-manila border-b-2 border-foreground/60 px-4 py-1.5 flex items-baseline justify-between gap-3"
          aria-hidden="true"
        >
          <span className="font-typewriter text-tag tracking-eyebrow uppercase text-bureau-ink">
            Case File
          </span>
          <span className="font-typewriter text-tag tracking-label uppercase text-bureau-ink-muted">
            No. ACB-{fileNumber}
          </span>
        </div>

        {/* Image Section - 3:2 crop */}
        <div className="relative aspect-3/2 overflow-hidden bg-muted border-b-4 border-border group-hover:border-bureau-border transition-colors duration-200">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={name}
              fill
              sizes="(max-width: 640px) 92vw, (max-width: 1024px) 48vw, 33vw"
              priority={priority}
              placeholder="blur"
              blurDataURL={blurUrl}
              className="object-cover object-top transition-all duration-500 group-hover:scale-105 sepia-light sepia-hover"
            />
          ) : (
            <div className="absolute inset-4 flex items-center justify-center border-2 border-dashed border-bureau-border bg-bureau-manila/30">
              <span className="font-typewriter text-tag tracking-eyebrow uppercase text-bureau-ink-muted text-center leading-relaxed">
                No photograph
                <br />
                on file
              </span>
            </div>
          )}
        </div>

        {/* Content Section */}
        <CardContent className="p-4 space-y-3">
          {/* Header with case type indicator */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <div className="text-xs uppercase tracking-widest text-muted-foreground font-typewriter mb-1">
                {type === "cryptid"
                  ? classification ?? "Creature File"
                  : "Case File"}
              </div>
              <h3 className="text-xl font-bold text-foreground leading-tight truncate group-hover:text-bureau-ink-dark transition-colors duration-200">
                {name}
              </h3>
            </div>
          </div>

          {/* Location with region chip */}
          <div className="flex items-center gap-2 text-sm">
            <MapPin className="h-4 w-4 text-primary shrink-0" />
            <span className="text-foreground truncate">{location}</span>
            {filingTag && (
              <LabelTape className="ml-auto shrink-0">
                {filingTitle ? <abbr title={filingTitle} className="no-underline">{filingTag}</abbr> : filingTag}
              </LabelTape>
            )}
          </div>

          {/* Excerpt */}
          {description && (
            <p className="text-sm text-foreground/70 leading-relaxed line-clamp-2">
              {description}
            </p>
          )}

          {/* View case file CTA */}
          <div className="pt-2 border-t border-border">
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-primary group-hover:gap-2.5 transition-all">
              View case file
              <ArrowRight className="h-4 w-4" />
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
});
CasefileCard.displayName = "CasefileCard";
