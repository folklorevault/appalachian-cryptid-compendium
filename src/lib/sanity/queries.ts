// GROQ queries for Sanity CMS

// Shared field projections to keep queries DRY
const listFields = `
  _id,
  name,
  subhead,
  slug,
  scientificName,
  classification,
  location,
  coordinates,
  region,
  states,
  dangerLevel,
  description,
  image,
  imageAlt,
  gridImage,
  tags,
  featured
`;

const detailFields = `
  _id,
  name,
  subhead,
  slug,
  scientificName,
  classification,
  location,
  coordinates,
  region,
  states,
  dangerLevel,
  firstDocumented,
  description,
  image,
  imageAlt,
  gridImage,
  tags,
  metaTitle,
  metaDescription,
  fileAbstract,
  caseFileSections[] {
    _key,
    heading,
    label,
    body
  },
  physicalDescription,
  behavior,
  habitat,
  diet,
  testimonies[] {
    _key,
    witness,
    date,
    location,
    account
  },
  notableSightings,
  bureauNotes,
  declassifiedBriefings[] {
    _key,
    question,
    answer
  },
  sightings[] {
    _key,
    date,
    location,
    coordinates,
    witness,
    account,
    source
  },
  sources[] {
    _key,
    title,
    author,
    date,
    url,
    note
  }
`;

// ── CRYPTID QUERIES ──────────────────────────────────────────

export const cryptidsListQuery = `*[_type == "cryptid"] | order(_createdAt desc) {
  ${listFields}
}`;

export const filteredCryptidsQuery = `*[_type == "cryptid"
  && ($region == "all" || region == $region)
  && ($dangerLevel == "all" || dangerLevel == $dangerLevel)
  && ($search == "" || name match $search || location match $search || description match $search)
] | order(_createdAt desc) {
  ${listFields}
}`;

export const cryptidBySlugQuery = `*[_type == "cryptid" && slug.current == $slug][0] {
  ${detailFields}
}`;

export const cryptidByIdQuery = `*[_type == "cryptid" && _id == $id][0] {
  ${detailFields}
}`;

export const mapCryptidsQuery = `*[_type == "cryptid" && defined(coordinates)] {
  _id,
  name,
  slug,
  location,
  dangerLevel,
  coordinates,
  description,
  gridImage
}`;

// Related case files, ranked so neighbors come first: a shared state counts
// most, then the same Bureau classification, then each shared tag, then the
// same region. "across-appalachia" is not a state, so it earns nothing.
// Ties fall back to name order so the strip stays the same between builds.
// $tags must be lowercased by the caller; tags in Sanity are mixed case.
export const relatedCryptidsQuery = `*[_type == "cryptid" && slug.current != $slug && defined(gridImage)] {
  _id,
  name,
  slug,
  location,
  states,
  dangerLevel,
  description,
  gridImage,
  "rank": count(states[@ in $states && @ != "across-appalachia"]) * 3
    + select(classification == $classification => 2, 0)
    + count(tags[lower(@) in $tags])
    + select(region == $region => 1, 0)
} | order(rank desc, name asc)[0...4]`;

// Anomaly files from the same states as a cryptid, for the cross-link row
// on cryptid pages. Empty for files filed only as "across-appalachia".
export const anomaliesInStatesQuery = `*[_type == "anomaly" && region in $states] | order(name asc)[0...3] {
  _id,
  name,
  slug,
  location,
  region,
  anomalyType
}`;

// Get all cryptid slugs (for generateStaticParams)
export const cryptidSlugsQuery = `*[_type == "cryptid"].slug.current`;

// Slugs with _updatedAt (for sitemap)
export const cryptidSlugsWithDatesQuery = `*[_type == "cryptid"]{ "slug": slug.current, _updatedAt }`;

// ── ANOMALY QUERIES ──────────────────────────────────────────

const anomalyListFields = `
  _id,
  _createdAt,
  name,
  subhead,
  slug,
  location,
  coordinates,
  region,
  subRegion,
  anomalyType,
  status,
  description,
  image,
  imageAlt,
  gridImage,
  tags,
  firstDocumented,
  firstDocumentedShort
`;

export const anomaliesListQuery = `*[_type == "anomaly"] | order(_createdAt desc) {
  ${anomalyListFields}
}`;

export const filteredAnomaliesQuery = `*[_type == "anomaly"
  && ($anomalyType == "all" || anomalyType == $anomalyType)
  && ($status == "all" || status == $status)
  && ($region == "all" || region == $region)
  && ($search == "" || name match $search || location match $search || description match $search)
] | order(_createdAt desc) {
  ${anomalyListFields}
}`;

export const anomalyBySlugQuery = `*[_type == "anomaly" && slug.current == $slug][0] {
  _id,
  "fileNumber": count(*[_type == "anomaly" && _createdAt < ^._createdAt]) + 1,
  name,
  subhead,
  slug,
  location,
  coordinates,
  region,
  subRegion,
  anomalyType,
  status,
  firstDocumented,
  firstDocumentedShort,
  description,
  metaTitle,
  metaDescription,
  fileAbstract,
  caseFileSections[] {
    _key,
    heading,
    label,
    body
  },
  image,
  imageAlt,
  gridImage,
  tags,
  phenomenon,
  theories,
  frequency,
  witnesses[] {
    _key,
    witness,
    date,
    account
  },
  relatedLocations,
  noteOnRecord,
  bureauNotes,
  safetyAdvisory,
  declassifiedBriefings[] {
    _key,
    question,
    answer
  },
  sightings[] {
    _key,
    date,
    location,
    coordinates,
    witness,
    account,
    source
  },
  sources[] {
    _key,
    title,
    author,
    date,
    url,
    note
  }
}`;

export const mapAnomaliesQuery = `*[_type == "anomaly" && defined(coordinates)] {
  _id,
  name,
  slug,
  location,
  anomalyType,
  status,
  coordinates,
  description,
  gridImage
}`;

// Same type or state first, then the newest other files, so the band always
// fills (a lone Haunting in West Virginia otherwise had no related files).
export const relatedAnomaliesQuery = `*[_type == "anomaly" && slug.current != $slug]
  | order((anomalyType == $anomalyType || region == $region) desc, _createdAt desc)[0...3] {
  _id,
  "fileNumber": count(*[_type == "anomaly" && _createdAt < ^._createdAt]) + 1,
  name,
  slug,
  location,
  anomalyType,
  status,
  description,
  gridImage
}`;

// Cryptid case files tied to an anomaly's state, for the cross-link group
// on anomaly pages.
export const cryptidsInStateQuery = `*[_type == "cryptid" && $region in states] | order(name asc)[0...4] {
  _id,
  name,
  slug,
  location,
  classification
}`;

// Everything filed under one state, for the roster on "State Files" bulletins.
// Unlike the two cross-link queries above, this one has no limit: the roster
// is the full count. Files tagged only "across-appalachia" belong to no state.
export const stateRosterQuery = `{
  "cryptids": *[_type == "cryptid" && $state in states] | order(name asc) {
    _id,
    name,
    slug,
    location,
    states,
    dangerLevel
  },
  "anomalies": *[_type == "anomaly" && region == $state] | order(name asc) {
    _id,
    name,
    slug,
    location,
    anomalyType
  }
}`;

// Get all anomaly slugs (for generateStaticParams)
export const anomalySlugsQuery = `*[_type == "anomaly"].slug.current`;

// Slugs with _updatedAt (for sitemap)
export const anomalySlugsWithDatesQuery = `*[_type == "anomaly"]{ "slug": slug.current, _updatedAt }`;

// ── BULLETIN QUERIES ──────────────────────────────────────────

const bulletinListFields = `
  _id,
  title,
  slug,
  bulletinNumber,
  date,
  category,
  summary,
  readTime,
  relatedCryptids[]-> { _id, name, slug }
`;

export const bulletinsListQuery = `*[_type == "bulletin"] | order(date desc) {
  ${bulletinListFields}
}`;

export const bulletinBySlugQuery = `*[_type == "bulletin" && slug.current == $slug][0] {
  _id,
  _type,
  title,
  slug,
  bulletinNumber,
  date,
  category,
  summary,
  metaTitle,
  metaDescription,
  readTime,
  format,
  specimen {
    number,
    wallLabel,
    accession[] { _key, label, value },
    curatorsNote,
    status[] { _key, label, value, emphasis },
    plates[] {
      ...,
      "dimensions": asset->metadata.dimensions { width, height },
      "lqip": asset->metadata.lqip
    }
  },
  body[] {
    ...,
    _type == "bodyImage" => {
      ...,
      "dimensions": asset->metadata.dimensions { width, height },
      "lqip": asset->metadata.lqip
    }
  },
  relatedCryptids[]-> { _id, name, slug },
  relatedAnomalies[]-> { _id, name, slug }
}`;

// Bulletins that reference a given cryptid or anomaly document id.
// Inverse of relatedCryptids[]/relatedAnomalies[] — `references()` matches
// a reference to $id anywhere in the document, so one query serves both.
export const bulletinsReferencingQuery = `*[_type == "bulletin" && references($id)] | order(date desc) {
  ${bulletinListFields}
}`;

export const bulletinSlugsQuery = `*[_type == "bulletin"].slug.current`;

// Slugs with _updatedAt (for sitemap)
export const bulletinSlugsWithDatesQuery = `*[_type == "bulletin"]{ "slug": slug.current, _updatedAt }`;

// ── RSS FEED QUERY ────────────────────────────────────────────
// Combined feed of all published content, newest first. Cryptids and
// anomalies have no `date` field, so we fall back to `_createdAt`.
export const feedItemsQuery = `*[_type in ["cryptid", "anomaly", "bulletin"] && defined(slug.current)]
  | order(coalesce(date, _createdAt) desc)[0...30] {
  _type,
  _id,
  "title": coalesce(title, name),
  "slug": slug.current,
  "summary": coalesce(summary, description),
  "publishedAt": coalesce(date, _createdAt)
}`;

// ── LINK IN BIO QUERY ─────────────────────────────────────────

// Newest published case files across both desks, for the "Just filed" block
// on /links. Social posts point at "link in bio", so this keeps the page
// current without anyone editing the Link in Bio singleton.
export const latestCaseFilesQuery = `*[_type in ["cryptid", "anomaly"] && defined(slug.current)]
  | order(_createdAt desc)[0...3] {
  _id,
  _type,
  name,
  "slug": slug.current,
  subhead,
  description,
  "kind": coalesce(anomalyType, classification),
  status,
  gridImage,
  imageAlt
}`;

export const linkInBioQuery = `*[_type == "linkInBio"][0] {
  _id,
  _type,
  tagline,
  pinnedNote,
  links[] {
    _key,
    label,
    url,
    description,
    badge
  },
  socials[] {
    _key,
    platform,
    url
  }
}`;

// ── HOMEPAGE: ANOMALIES DESK ─────────────────────────────────

export const homepageAnomaliesDeskQuery = `*[_type == "homepageAnomaliesDesk"][0] {
  eyebrow,
  headline,
  intro,
  typedLine,
  countSuffix,
  buttonLabel,
  briefingBulletin-> { title, slug },
  featuredAnomaly-> {
    ${anomalyListFields}
  },
  featureHeadline,
  featureHeadlineEmphasis,
  featureRules,
  featureBlurb,
  featureImage
}`;

// Fallback feature when the singleton hasn't been created yet.
export const anomalyListItemBySlugQuery = `*[_type == "anomaly" && slug.current == $slug][0] {
  ${anomalyListFields}
}`;

// ── EVENTS DIRECTORY ─────────────────────────────────────────
// Internal fields (organizerType, webPresence) are deliberately not projected.

const eventFields = `
  _id,
  _updatedAt,
  name,
  slug,
  kind,
  legend,
  subjects[]-> { _id, _type, name, slug, image },
  summary,
  town,
  state,
  organizer,
  officialUrl,
  admission,
  familyFriendly,
  performers[] { name, kind },
  usualMonth,
  usualTiming,
  editions[] { _key, year, startDate, endDate, ticketPrice, ticketsOnSale, verifiedAt, sourceUrl },
  lastCheckedAt
`;

export const eventsListQuery = `*[_type == "event" && defined(slug.current)] | order(name asc) {
  ${eventFields}
}`;

export const eventBySlugQuery = `*[_type == "event" && slug.current == $slug][0] {
  ${eventFields}
}`;

// Events that list a given cryptid or anomaly in `subjects` (the case-file
// "Where to celebrate" box).
export const eventsReferencingQuery = `*[_type == "event" && references($id)] | order(usualMonth asc) {
  ${eventFields}
}`;

export const eventSlugsQuery = `*[_type == "event" && defined(slug.current)].slug.current`;

// Slugs with _updatedAt (for sitemap)
export const eventSlugsWithDatesQuery = `*[_type == "event" && defined(slug.current)]{ "slug": slug.current, _updatedAt }`;

// ── STANDING FILES ───────────────────────────────────────────
// Evergreen hubs at /standing-files/{slug}. Only open files get a page;
// in-preparation ones still list (dimmed, unlinked) on the index and band.

const standingFileListFields = `
  _id,
  sfNumber,
  title,
  "slug": slug.current,
  status,
  revisedAt,
  summary,
  "members": caseFiles[defined(file->name)].file->name
`;

export const standingFilesListQuery = `*[_type == "standingFile" && defined(slug.current) && defined(sfNumber)]
  | order(sfNumber asc) {
  ${standingFileListFields}
}`;

export const standingFileBySlugQuery = `*[_type == "standingFile" && status == "open" && slug.current == $slug][0] {
  ${standingFileListFields},
  _updatedAt,
  subtitle,
  topicLabel,
  lede,
  shortAnswer,
  "caseFiles": caseFiles[defined(file->slug.current)] {
    _key,
    placeLabel,
    "blurb": coalesce(blurb, file->description),
    "file": file-> {
      _id,
      _type,
      name,
      "slug": slug.current,
      "kind": coalesce(anomalyType, classification)
    }
  },
  body,
  glossary[] { _key, term, definition },
  relatedBulletins[]-> { ${bulletinListFields} },
  "eventsMatch": { "refs": eventsMatch.cases[]._ref, "legends": eventsMatch.legends },
  eventsFallback[] { _key, name, town, cadence },
  recommendations,
  reportPrompt,
  statusLine,
  metaTitle,
  metaDescription,
  ogImage
}`;

export const standingFileSlugsQuery = `*[_type == "standingFile" && status == "open" && defined(slug.current)].slug.current`;

// For the sitemap: lastmod comes from revisedAt, the date the file says it changed.
export const standingFileSlugsWithDatesQuery = `*[_type == "standingFile" && status == "open" && defined(slug.current)]{
  "slug": slug.current,
  "_updatedAt": coalesce(revisedAt, _updatedAt)
}`;

// Open standing files that gather a given case file, lowest number first,
// with up to three sibling files for the "Also in this standing file" row.
export const standingFilesForCaseQuery = `*[_type == "standingFile" && status == "open" && $id in caseFiles[].file._ref]
  | order(sfNumber asc) {
  _id,
  sfNumber,
  title,
  topicLabel,
  "slug": slug.current,
  "fileCount": count(caseFiles[defined(file->slug.current)]),
  "siblings": caseFiles[file._ref != $id && defined(file->slug.current)][0...3].file-> {
    _id,
    name,
    "slug": slug.current,
    "type": _type,
    "kind": coalesce(anomalyType, classification)
  }
}`;

// Upcoming events for a standing file: an event matches when its case files
// include one of $refs or its "Celebrates" value is one of $legends. Event
// days are plain dates in editions[]; $today is YYYY-MM-DD in Eastern time.
export const standingFileEventsQuery = `*[_type == "event" && defined(slug.current)
  && (count((subjects[]._ref)[@ in $refs]) > 0 || legend in $legends)
  && count(editions[coalesce(endDate, startDate) >= $today]) > 0] {
  _id,
  name,
  town,
  state,
  "slug": slug.current,
  "next": editions[coalesce(endDate, startDate) >= $today] | order(startDate asc)[0] { startDate, endDate, year }
} | order(next.startDate asc)[0...4]`;

// The reverse: open standing files whose events match a given event.
export const standingFilesForEventQuery = `*[_type == "standingFile" && status == "open"
  && (count(eventsMatch.cases[_ref in $refs]) > 0 || $legend in eventsMatch.legends)]
  | order(sfNumber asc) {
  _id,
  sfNumber,
  title,
  topicLabel,
  "slug": slug.current
}`;
