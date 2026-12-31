// Server-side data fetchers for Sanity CMS with static fallback
// Used in Server Components — no client-side caching needed.

import { cache } from "react";
import { sanityReadClient } from "./client";
import {
  cryptidsListQuery,
  filteredCryptidsQuery,
  cryptidBySlugQuery,
  cryptidSlugsQuery,
  cryptidSlugsWithDatesQuery,
  mapCryptidsQuery,
  relatedCryptidsQuery,
  anomaliesInStatesQuery,
  anomaliesListQuery,
  filteredAnomaliesQuery,
  anomalyBySlugQuery,
  anomalySlugsQuery,
  anomalySlugsWithDatesQuery,
  mapAnomaliesQuery,
  relatedAnomaliesQuery,
  cryptidsInStateQuery,
  stateRosterQuery,
  bulletinsListQuery,
  bulletinBySlugQuery,
  bulletinsReferencingQuery,
  bulletinSlugsQuery,
  bulletinSlugsWithDatesQuery,
  feedItemsQuery,
  linkInBioQuery,
  latestCaseFilesQuery,
  homepageAnomaliesDeskQuery,
  anomalyListItemBySlugQuery,
  eventsListQuery,
  eventBySlugQuery,
  eventsReferencingQuery,
  eventSlugsQuery,
  eventSlugsWithDatesQuery,
  standingFilesListQuery,
  standingFileBySlugQuery,
  standingFileSlugsQuery,
  standingFileSlugsWithDatesQuery,
  standingFilesForCaseQuery,
  standingFileEventsQuery,
  standingFilesForEventQuery,
} from "./queries";
import { cryptids as staticCryptids } from "@/data/cryptids";
import type {
  SanityCryptid,
  SanityCryptidListItem,
  SanityCryptidMapItem,
  SanityAnomaly,
  SanityAnomalyListItem,
  SanityAnomalyMapItem,
  StateRoster,
  SanityBulletinListItem,
  SanityBulletin,
  SanityLinkInBio,
  LatestCaseFile,
  SanityHomepageAnomaliesDesk,
  FeedItem,
  SanityEvent,
  SanityStandingFile,
  SanityStandingFileListItem,
  StandingFileBacklink,
  StandingFileEvent,
  StandingFileEventLink,
} from "@/types/sanity";
import { bulletins as staticBulletins, bulletinToListItem } from "@/data/bulletins";

// ── Sanity fetch with fallback ───────────────────────────────

async function sanityFetch<T>(
  query: string,
  params?: Record<string, unknown>,
  tags?: string[]
): Promise<T | null> {
  try {
    return await sanityReadClient.fetch<T>(query, params, {
      next: { tags: tags ?? ["sanity"] },
    });
  } catch (error) {
    console.error("Sanity fetch failed, falling back to static data:", error);
    return null;
  }
}

// ── Static data conversion ───────────────────────────────────

const cryptidCoordinates: Record<string, { lat: number; lng: number }> = {
  mothman: { lat: 38.8451, lng: -82.1371 },
  "wampus-cat": { lat: 35.9606, lng: -83.9207 },
  "moon-eyed-people": { lat: 35.4676, lng: -83.5174 },
  "skunk-ape": { lat: 25.9543, lng: -81.0503 },
  "lizard-man": { lat: 34.2018, lng: -80.2307 },
  "fouke-monster": { lat: 33.2681, lng: -93.893 },
  tailypo: { lat: 36.6002, lng: -81.2198 },
  "grafton-monster": { lat: 39.3429, lng: -80.0187 },
  "white-screamer": { lat: 34.8, lng: -87.6769 },
};

function convertStaticToSanityFormat(
  cryptid: (typeof staticCryptids)[0]
): SanityCryptid {
  const coords = cryptidCoordinates[cryptid.id];

  return {
    _id: cryptid.id,
    _type: "cryptid",
    name: cryptid.name,
    slug: { _type: "slug", current: cryptid.id },
    scientificName: cryptid.scientificName,
    classification: cryptid.classification,
    location: cryptid.location,
    coordinates: coords
      ? { _type: "geopoint", lat: coords.lat, lng: coords.lng }
      : undefined,
    // Cast is safe only if static data uses exact casing matching the union type.
    // If a new region is added to static data, update the union in src/types/sanity.ts.
    region: cryptid.region as "Appalachia" | "Southeast" | "Southern",
    dangerLevel: cryptid.dangerLevel,
    firstDocumented: cryptid.firstDocumented,
    description: cryptid.description,
    image: undefined,
    gridImage: undefined,
    tags: cryptid.tags,
    physicalDescription: cryptid.physicalDescription,
    behavior: cryptid.behavior,
    habitat: cryptid.habitat,
    diet: cryptid.diet,
    testimonies: cryptid.testimonies.map((t, idx) => ({
      _key: `testimony-${idx}`,
      witness: t.witness,
      date: t.date,
      location: t.location,
      account: t.account,
    })),
    notableSightings: cryptid.notableSightings,
    bureauNotes: cryptid.bureauNotes,
    featured: cryptid.featured,
  };
}

function getStaticCryptids(filters?: {
  region?: string;
  dangerLevel?: string;
  search?: string;
}): SanityCryptidListItem[] {
  let results = staticCryptids.map(convertStaticToSanityFormat);

  if (filters?.region && filters.region !== "all") {
    results = results.filter(
      (c) => c.region.toLowerCase() === filters.region!.toLowerCase()
    );
  }
  if (filters?.dangerLevel && filters.dangerLevel !== "all") {
    results = results.filter((c) => c.dangerLevel === filters.dangerLevel);
  }
  if (filters?.search) {
    const search = filters.search.toLowerCase();
    results = results.filter(
      (c) =>
        c.name.toLowerCase().includes(search) ||
        c.location.toLowerCase().includes(search) ||
        (c.description?.toLowerCase().includes(search) ?? false)
    );
  }

  return results;
}

// ── Cryptid fetchers ─────────────────────────────────────────

export async function fetchCryptids(filters?: {
  region?: string;
  dangerLevel?: string;
  search?: string;
}): Promise<SanityCryptidListItem[]> {
  if (filters?.region || filters?.dangerLevel || filters?.search) {
    const result = await sanityFetch<SanityCryptidListItem[]>(
      filteredCryptidsQuery,
      {
        region: filters.region || "all",
        dangerLevel: filters.dangerLevel || "all",
        search: filters.search ? `*${filters.search}*` : "",
      },
      ["cryptids"]
    );
    return result ?? getStaticCryptids(filters);
  }

  const result =
    await sanityFetch<SanityCryptidListItem[]>(cryptidsListQuery, undefined, ["cryptids"]);
  return result ?? getStaticCryptids();
}

// Note: React.cache() deduplicates within a single render tree, but Next.js App Router
// runs generateMetadata and the page component in separate async contexts, so a second
// Sanity fetch will still occur for the same slug. Full deduplication would require
// next/cache unstable_cache, which is a larger refactor.
export const fetchCryptidBySlug = cache(async (
  slug: string
): Promise<SanityCryptid | null> => {
  const result = await sanityFetch<SanityCryptid>(cryptidBySlugQuery, {
    slug,
  }, ["cryptids", `cryptid-${slug}`]);
  if (result) return result;

  const cryptid = staticCryptids.find((c) => c.id === slug);
  return cryptid ? convertStaticToSanityFormat(cryptid) : null;
});

export async function fetchCryptidSlugs(): Promise<string[]> {
  const result = await sanityFetch<string[]>(cryptidSlugsQuery, undefined, ["cryptids"]);
  return result ?? staticCryptids.map((c) => c.id);
}

export async function fetchMapCryptids(): Promise<SanityCryptidMapItem[]> {
  const result = await sanityFetch<SanityCryptidMapItem[]>(mapCryptidsQuery, undefined, ["cryptids"]);
  if (result) return result;

  return staticCryptids
    .filter((c) => cryptidCoordinates[c.id])
    .map((c) => {
      const coords = cryptidCoordinates[c.id];
      return {
        _id: c.id,
        name: c.name,
        slug: { _type: "slug" as const, current: c.id },
        location: c.location,
        dangerLevel: c.dangerLevel,
        coordinates: {
          _type: "geopoint" as const,
          lat: coords.lat,
          lng: coords.lng,
        },
        description: c.description,
        gridImage: undefined,
      };
    });
}

export async function fetchRelatedCryptids(cryptid: {
  slug: string;
  region: string;
  states?: string[];
  classification?: string;
  tags?: string[];
}): Promise<SanityCryptidListItem[]> {
  const params = {
    slug: cryptid.slug,
    region: cryptid.region,
    states: cryptid.states ?? [],
    classification: cryptid.classification ?? "",
    tags: (cryptid.tags ?? []).map((t) => t.toLowerCase()),
  };
  const result = await sanityFetch<SanityCryptidListItem[]>(
    relatedCryptidsQuery,
    params,
    ["cryptids"]
  );
  if (result) return result;

  // Static fallback: same classification first, then same region.
  return staticCryptids
    .filter((c) => c.id !== cryptid.slug)
    .map((c) => ({
      c,
      rank:
        (c.classification === cryptid.classification ? 2 : 0) +
        (c.region === cryptid.region ? 1 : 0),
    }))
    .filter(({ rank }) => rank > 0)
    .sort((a, b) => b.rank - a.rank || a.c.name.localeCompare(b.c.name))
    .slice(0, 4)
    .map(({ c }) => convertStaticToSanityFormat(c));
}

/** Anomaly files filed in any of a cryptid's states (cross-link row). */
export async function fetchAnomaliesInStates(
  states: string[] | undefined
): Promise<SanityAnomalyListItem[]> {
  const codes = (states ?? []).filter((s) => s !== "across-appalachia");
  if (codes.length === 0) return [];
  return (
    (await sanityFetch<SanityAnomalyListItem[]>(
      anomaliesInStatesQuery,
      { states: codes },
      ["anomalies"]
    )) ?? []
  );
}

export type SlugWithDate = { slug: string; _updatedAt: string };

export async function fetchCryptidSlugsWithDates(): Promise<SlugWithDate[]> {
  const result = await sanityFetch<SlugWithDate[]>(cryptidSlugsWithDatesQuery, undefined, ["cryptids"]);
  return result ?? staticCryptids.map((c) => ({ slug: c.id, _updatedAt: new Date().toISOString() }));
}

// ── Anomaly fetchers ─────────────────────────────────────────
// Note: Unlike cryptids, there is no static fallback data for anomalies. All anomaly
// content is Sanity-only. If Sanity is unavailable, anomaly pages will be empty and
// generateStaticParams will produce no anomaly routes. To add resilience, create a
// src/data/anomalies.ts seed file (mirroring src/data/cryptids.ts) and wire it in here.

export async function fetchAnomalies(filters?: {
  anomalyType?: string;
  status?: string;
  region?: string;
  search?: string;
}): Promise<SanityAnomalyListItem[]> {
  if (
    filters?.anomalyType ||
    filters?.status ||
    filters?.region ||
    filters?.search
  ) {
    return (
      (await sanityFetch<SanityAnomalyListItem[]>(filteredAnomaliesQuery, {
        anomalyType: filters.anomalyType || "all",
        status: filters.status || "all",
        region: filters.region || "all",
        search: filters.search ? `*${filters.search}*` : "",
      }, ["anomalies"])) ?? []
    );
  }

  return (
    (await sanityFetch<SanityAnomalyListItem[]>(anomaliesListQuery, undefined, ["anomalies"])) ?? []
  );
}

export const fetchAnomalyBySlug = cache(async (
  slug: string
): Promise<SanityAnomaly | null> => {
  return sanityFetch<SanityAnomaly>(anomalyBySlugQuery, { slug }, ["anomalies", `anomaly-${slug}`]);
});

export async function fetchAnomalySlugs(): Promise<string[]> {
  return (await sanityFetch<string[]>(anomalySlugsQuery, undefined, ["anomalies"])) ?? [];
}

export async function fetchMapAnomalies(): Promise<SanityAnomalyMapItem[]> {
  return (
    (await sanityFetch<SanityAnomalyMapItem[]>(mapAnomaliesQuery, undefined, ["anomalies"])) ?? []
  );
}

export async function fetchRelatedAnomalies(
  slug: string,
  anomalyType: string,
  region: string
): Promise<SanityAnomalyListItem[]> {
  return (
    (await sanityFetch<SanityAnomalyListItem[]>(relatedAnomaliesQuery, {
      slug,
      anomalyType,
      region,
    }, ["anomalies"])) ?? []
  );
}

/** Cryptid case files tied to an anomaly's state (cross-link group). */
export async function fetchCryptidsInState(
  region: string | undefined
): Promise<SanityCryptidListItem[]> {
  if (!region) return [];
  return (
    (await sanityFetch<SanityCryptidListItem[]>(
      cryptidsInStateQuery,
      { region },
      ["cryptids"]
    )) ?? []
  );
}

/**
 * Every published file in one state, for "State Files" bulletins. Tagged
 * "cryptids" and "anomalies" so publishing a case file updates the roster.
 * Null when Sanity is unavailable, so the page never shows a wrong count.
 */
export async function fetchStateRoster(state: string): Promise<StateRoster | null> {
  return sanityFetch<StateRoster>(stateRosterQuery, { state }, ["cryptids", "anomalies"]);
}

export async function fetchAnomalySlugsWithDates(): Promise<SlugWithDate[]> {
  return (await sanityFetch<SlugWithDate[]>(anomalySlugsWithDatesQuery, undefined, ["anomalies"])) ?? [];
}

// ── Bulletin fetchers ─────────────────────────────────────────

export async function fetchBulletins(): Promise<SanityBulletinListItem[]> {
  const result = await sanityFetch<SanityBulletinListItem[]>(
    bulletinsListQuery,
    undefined,
    ["bulletins"]
  );
  if (result && result.length > 0) return result;
  return staticBulletins.map(bulletinToListItem);
}

export const fetchBulletinBySlug = cache(async (
  slug: string
): Promise<SanityBulletin | null> => {
  const result = await sanityFetch<SanityBulletin>(
    bulletinBySlugQuery,
    { slug },
    ["bulletins", `bulletin-${slug}`]
  );
  if (result) return result;

  const bulletin = staticBulletins.find((b) => b.slug.current === slug);
  return bulletin ?? null;
});

/**
 * Bulletins that reference a given cryptid or anomaly (by document _id).
 * Powers the reciprocal "Referenced in Bureau Bulletins" section on
 * cryptid/anomaly detail pages. Tagged "bulletins" so editing a bulletin's
 * related refs revalidates these sections too.
 */
export async function fetchBulletinsReferencing(
  id: string
): Promise<SanityBulletinListItem[]> {
  const result = await sanityFetch<SanityBulletinListItem[]>(
    bulletinsReferencingQuery,
    { id },
    ["bulletins"]
  );
  if (result) return result;

  // Static fallback: match against static bulletins' relatedCryptids ids.
  // (Static data has no anomaly references; anomalies are Sanity-only.)
  return staticBulletins
    .filter((b) => b.relatedCryptids?.some((c) => c._id === id))
    .map(bulletinToListItem);
}

export async function fetchBulletinSlugs(): Promise<string[]> {
  const result = await sanityFetch<string[]>(
    bulletinSlugsQuery,
    undefined,
    ["bulletins"]
  );
  if (result && result.length > 0) return result;
  return staticBulletins.map((b) => b.slug.current);
}

export async function fetchBulletinSlugsWithDates(): Promise<SlugWithDate[]> {
  const result = await sanityFetch<SlugWithDate[]>(bulletinSlugsWithDatesQuery, undefined, ["bulletins"]);
  if (result && result.length > 0) return result;
  return staticBulletins.map((b) => ({ slug: b.slug.current, _updatedAt: new Date().toISOString() }));
}

// ── Link in Bio fetcher ──────────────────────────────────────

const fallbackLinkInBio: SanityLinkInBio = {
  _id: "linkInBio-fallback",
  _type: "linkInBio",
  tagline:
    "Documenting the unexplained in the Appalachian region.",
  links: [
    {
      label: "The Field Guide",
      url: "/",
      description: "Catalogued cryptid case files from the Bureau archives.",
    },
    {
      label: "Anomalies Desk",
      url: "/anomalies",
      description: "Hauntings, omen events, and unclassified phenomena.",
    },
    {
      label: "Bureau Bulletins",
      url: "/bulletins",
      description: "Field primers and regional analysis from the Records Division.",
    },
    {
      label: "Sighting Map",
      url: "/map",
      description: "Plotted encounters across the region.",
    },
    {
      label: "Report a Sighting",
      url: "/report",
      description: "Submit a witness account to the Bureau.",
    },
  ],
};

export async function fetchLinkInBio(): Promise<SanityLinkInBio> {
  const result = await sanityFetch<SanityLinkInBio>(linkInBioQuery, undefined, [
    "linkInBio",
  ]);
  return result ?? fallbackLinkInBio;
}

// Newest case files for /links. Static fallback has no creation dates, so it
// just shows the first few static cryptids.
export async function fetchLatestCaseFiles(): Promise<LatestCaseFile[]> {
  const result = await sanityFetch<LatestCaseFile[]>(latestCaseFilesQuery, undefined, [
    "cryptids",
    "anomalies",
  ]);
  if (result && result.length > 0) return result;
  return staticCryptids.slice(0, 3).map((c) => ({
    _id: c.id,
    _type: "cryptid" as const,
    name: c.name,
    slug: c.id,
    description: c.description,
    kind: c.classification,
  }));
}

// ── RSS feed fetcher ─────────────────────────────────────────

export async function fetchFeedItems(): Promise<FeedItem[]> {
  const result = await sanityFetch<FeedItem[]>(feedItemsQuery, undefined, [
    "cryptids",
    "anomalies",
    "bulletins",
  ]);
  if (result && result.length > 0) return result;

  // Static fallback (Sanity unavailable): cryptids + bulletins only —
  // there is no static anomaly data. Static cryptids have no real timestamp,
  // so they sort beneath dated bulletins.
  const now = new Date().toISOString();
  const fallback: FeedItem[] = [
    ...staticBulletins.map((b) => ({
      _type: "bulletin" as const,
      _id: b.slug.current,
      title: b.title,
      slug: b.slug.current,
      summary: b.summary,
      publishedAt: b.date,
    })),
    ...staticCryptids.map((c) => ({
      _type: "cryptid" as const,
      _id: c.id,
      title: c.name,
      slug: c.id,
      summary: c.description,
      publishedAt: now,
    })),
  ];
  return fallback
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, 30);
}

// ── Homepage: Anomalies Desk band ────────────────────────────

// Used until the singleton exists in Sanity, so the band ships with its copy.
const fallbackAnomaliesDesk: SanityHomepageAnomaliesDesk = {
  eyebrow: "The Anomalies Desk",
  headline: "Not everything strange has a body.",
  intro:
    "Some things don't leave tracks. Some don't have names. There are lights nobody can account for, sounds nobody wants to answer, and places where something simply isn't right.",
  typedLine: "The Bureau maintains a separate department for these matters.",
  countSuffix: "None satisfactorily explained.",
  buttonLabel: "Explore the Anomalies Desk",
  featureHeadline: "If you hear whistling after dark,",
  featureHeadlineEmphasis: "you didn't.",
  featureRules: ["If you hear it, you didn't.", "If you whistled first, stop."],
  featureBlurb:
    "A whistle in the woods after dark. It's too clean, too close, sometimes answering when called back. Generations of mountain elders have passed this warning down without ever quite explaining what's doing the whistling.",
};

const FALLBACK_FEATURED_SLUG = "the-whistler";

export async function fetchHomepageAnomaliesDesk(): Promise<SanityHomepageAnomaliesDesk> {
  const tags = ["homepageAnomaliesDesk", "anomalies", "bulletins"];
  const desk = await sanityFetch<SanityHomepageAnomaliesDesk | null>(
    homepageAnomaliesDeskQuery,
    undefined,
    tags
  );
  if (desk) {
    // Required desk copy falls back field by field. Feature fields don't, so
    // the Whistler's headline never lands on a different featured anomaly.
    return {
      ...desk,
      eyebrow: desk.eyebrow || fallbackAnomaliesDesk.eyebrow,
      headline: desk.headline || fallbackAnomaliesDesk.headline,
      intro: desk.intro || fallbackAnomaliesDesk.intro,
      buttonLabel: desk.buttonLabel || fallbackAnomaliesDesk.buttonLabel,
    };
  }

  const featuredAnomaly = await sanityFetch<SanityAnomalyListItem | null>(
    anomalyListItemBySlugQuery,
    { slug: FALLBACK_FEATURED_SLUG },
    tags
  );
  return { ...fallbackAnomaliesDesk, featuredAnomaly };
}

// ── Event fetchers ───────────────────────────────────────────
// Sanity-only, like anomalies: there is no static fallback for events.

export async function fetchEvents(): Promise<SanityEvent[]> {
  return (await sanityFetch<SanityEvent[]>(eventsListQuery, undefined, ["events"])) ?? [];
}

export const fetchEventBySlug = cache(async (
  slug: string
): Promise<SanityEvent | null> => {
  return sanityFetch<SanityEvent>(eventBySlugQuery, { slug }, ["events", `event-${slug}`]);
});

/** Events that celebrate a given cryptid or anomaly (by document _id). */
export async function fetchEventsReferencing(id: string): Promise<SanityEvent[]> {
  return (await sanityFetch<SanityEvent[]>(eventsReferencingQuery, { id }, ["events"])) ?? [];
}

export async function fetchEventSlugs(): Promise<string[]> {
  return (await sanityFetch<string[]>(eventSlugsQuery, undefined, ["events"])) ?? [];
}

export async function fetchEventSlugsWithDates(): Promise<SlugWithDate[]> {
  return (await sanityFetch<SlugWithDate[]>(eventSlugsWithDatesQuery, undefined, ["events"])) ?? [];
}

// ── Standing file fetchers ───────────────────────────────────
// Sanity-only, like anomalies and events: with no Sanity there are no
// standing files, and every page or row that shows them renders nothing.
//
// Tags: a standing file shows case file names and blurbs, bulletins and
// events, so its fetches carry those tags too. Case file and event pages
// carry "standingFiles" on their backlink fetches, so publishing a standing
// file refreshes the pages it points at.

export async function fetchStandingFiles(): Promise<SanityStandingFileListItem[]> {
  return (
    (await sanityFetch<SanityStandingFileListItem[]>(standingFilesListQuery, undefined, [
      "standingFiles",
      "cryptids",
      "anomalies",
    ])) ?? []
  );
}

/** Open standing files only: an in-preparation file has no page. */
export const fetchStandingFileBySlug = cache(async (
  slug: string
): Promise<SanityStandingFile | null> => {
  return sanityFetch<SanityStandingFile>(standingFileBySlugQuery, { slug }, [
    "standingFiles",
    `standingFile-${slug}`,
    "cryptids",
    "anomalies",
    "bulletins",
  ]);
});

export async function fetchStandingFileSlugs(): Promise<string[]> {
  return (await sanityFetch<string[]>(standingFileSlugsQuery, undefined, ["standingFiles"])) ?? [];
}

export async function fetchStandingFileSlugsWithDates(): Promise<SlugWithDate[]> {
  return (
    (await sanityFetch<SlugWithDate[]>(standingFileSlugsWithDatesQuery, undefined, [
      "standingFiles",
    ])) ?? []
  );
}

/** Open standing files that gather a cryptid or anomaly (by document _id). */
export async function fetchStandingFilesForCase(id: string): Promise<StandingFileBacklink[]> {
  return (
    (await sanityFetch<StandingFileBacklink[]>(standingFilesForCaseQuery, { id }, [
      "standingFiles",
      "cryptids",
      "anomalies",
    ])) ?? []
  );
}

/**
 * Up to four upcoming events for a standing file. `today` is YYYY-MM-DD in
 * Eastern time (see todayISO), so an event stays listed through its last day.
 */
export async function fetchStandingFileEvents(
  match: { refs?: string[]; legends?: string[] } | undefined,
  today: string
): Promise<StandingFileEvent[]> {
  const refs = match?.refs ?? [];
  const legends = match?.legends ?? [];
  if (refs.length === 0 && legends.length === 0) return [];
  return (
    (await sanityFetch<StandingFileEvent[]>(
      standingFileEventsQuery,
      { refs, legends, today },
      ["events", "standingFiles"]
    )) ?? []
  );
}

/** Open standing files whose events match this event, for its "lore behind it" line. */
export async function fetchStandingFilesForEvent(
  event: Pick<SanityEvent, "legend" | "subjects">
): Promise<StandingFileEventLink[]> {
  return (
    (await sanityFetch<StandingFileEventLink[]>(
      standingFilesForEventQuery,
      { refs: (event.subjects ?? []).map((s) => s._id), legend: event.legend ?? "" },
      ["standingFiles", "events"]
    )) ?? []
  );
}
