import {
  PortableText,
  type PortableTextBlock,
  type PortableTextComponents,
} from "@portabletext/react";
import type { SanityGlossaryEntry } from "@/types/sanity";

/** Inline marks shared by the lede, essay and glossary definitions. */
const marks: PortableTextComponents["marks"] = {
  link: ({ children, value }) => {
    const href: string = value?.href ?? "";
    const external = /^https?:\/\//.test(href) && !href.includes("appalachiancryptid.com");
    return (
      <a
        href={href}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        className="text-primary underline underline-offset-4 decoration-1 hover:decoration-2"
      >
        {children}
      </a>
    );
  },
};

const ledeComponents: PortableTextComponents = {
  block: {
    normal: ({ children }) => (
      <p className="text-base leading-relaxed text-foreground max-w-[46rem]">{children}</p>
    ),
  },
  marks,
};

/** Opening paragraphs under the title. */
export function StandingFileLede({ value }: { value: unknown[] }) {
  return (
    <div className="space-y-3">
      <PortableText value={value as PortableTextBlock[]} components={ledeComponents} />
    </div>
  );
}

const definitionComponents: PortableTextComponents = {
  block: {
    normal: ({ children }) => (
      <p className="text-base leading-relaxed text-foreground/90 mb-3 last:mb-0">{children}</p>
    ),
  },
  marks,
};

/** The word-and-meaning list: term in a typewriter label, meaning beside it. */
export function Glossary({ entries, heading }: { entries: SanityGlossaryEntry[]; heading?: string }) {
  if (entries.length === 0) return null;
  return (
    <div className="my-6">
      {heading && <h3 className="font-display font-bold text-lg leading-tight text-foreground mb-3">{heading}</h3>}
      <dl className="border-t border-border">
        {entries.map((entry) => (
          <div
            key={entry._key}
            className="grid grid-cols-1 gap-x-6 gap-y-1.5 py-4 border-b border-border sm:grid-cols-[10rem_minmax(0,1fr)]"
          >
            <dt className="pt-1 font-typewriter text-xs tracking-eyebrow uppercase text-primary">
              {entry.term}
            </dt>
            <dd>
              <PortableText
                value={entry.definition as PortableTextBlock[]}
                components={definitionComponents}
              />
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

interface StandingFileEssayProps {
  body: unknown[];
  glossary?: SanityGlossaryEntry[];
}

/**
 * The essay, in H2 sections. The glossary renders where a "Glossary goes
 * here" block sits in the body; if the editor never placed one, it follows
 * the essay so the list is never lost.
 */
export function StandingFileEssay({ body, glossary = [] }: StandingFileEssayProps) {
  const blocks = body as Array<PortableTextBlock & { _type: string }>;
  const placed = blocks.some((b) => b._type === "glossaryPlacement");

  const components: PortableTextComponents = {
    block: {
      normal: ({ children }) => (
        <p className="text-base leading-relaxed text-foreground/90 mb-4">{children}</p>
      ),
      h2: ({ children }) => (
        <h2 className="font-display font-bold text-xl text-foreground leading-tight mt-10 mb-3 first:mt-0">
          {children}
        </h2>
      ),
      h3: ({ children }) => (
        <h3 className="font-display font-bold text-lg text-foreground leading-tight mt-6 mb-2">
          {children}
        </h3>
      ),
      blockquote: ({ children }) => (
        <blockquote className="my-6 border-l-2 border-primary pl-4 italic text-muted-foreground">
          {children}
        </blockquote>
      ),
    },
    list: {
      bullet: ({ children }) => <ul className="mb-4 list-disc pl-5 space-y-1.5">{children}</ul>,
      number: ({ children }) => <ol className="mb-4 list-decimal pl-5 space-y-1.5">{children}</ol>,
    },
    listItem: ({ children }) => <li className="text-base leading-relaxed text-foreground/90">{children}</li>,
    marks,
    types: {
      glossaryPlacement: ({ value }: { value: { heading?: string } }) => (
        <Glossary entries={glossary} heading={value.heading} />
      ),
    },
  };

  return (
    <div>
      <PortableText value={blocks} components={components} />
      {!placed && <Glossary entries={glossary} />}
    </div>
  );
}
