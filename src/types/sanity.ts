// TypeScript types for Sanity CMS data

export interface SanityImage {
  _type: 'image'
  asset: {
    _ref: string
    _type: 'reference'
  }
  hotspot?: {
    x: number
    y: number
    height: number
    width: number
  }
}

export interface SanityGeopoint {
  _type: 'geopoint'
  lat: number
  lng: number
  alt?: number
}

export interface SanitySlug {
  _type: 'slug'
  current: string
}

/** One entry in a case file's "Source Documents" list. */
export interface SanitySource {
  _key: string
  title: string
  author?: string
  date?: string
  url?: string
  note?: string
}

export interface SanityDeclassifiedBriefing {
  _key: string
  question: string
  answer: string
}

export interface SanityCaseFileSection {
  _key: string
  heading: string
  label?: string
  body: string
}

export interface SanityTestimony {
  _key: string
  witness: string
  date?: string
  location?: string
  account: string
}

export interface SanitySighting {
  _key: string
  date?: string
  location: string
  coordinates?: SanityGeopoint
  witness?: string
  account?: string
  source?: string
}

export interface SanityCryptid {
  _id: string
  _type: 'cryptid'
  name: string
  subhead?: string
  slug: SanitySlug
  scientificName?: string
  classification?: string
  location: string
  coordinates?: SanityGeopoint
  region: 'Appalachia' | 'Southeast' | 'Southern'
  /** State codes / "across-appalachia" — see src/lib/states.ts */
  states?: string[]
  dangerLevel: 'Low' | 'Medium' | 'High'
  firstDocumented?: string
  description?: string
  image?: SanityImage
  imageAlt?: string
  gridImage?: SanityImage
  tags?: string[]
  metaTitle?: string
  metaDescription?: string
  fileAbstract?: string
  caseFileSections?: SanityCaseFileSection[]
  physicalDescription?: string
  behavior?: string
  habitat?: string
  diet?: string
  testimonies?: SanityTestimony[]
  notableSightings?: string
  bureauNotes?: string
  declassifiedBriefings?: SanityDeclassifiedBriefing[]
  sightings?: SanitySighting[]
  sources?: SanitySource[]
  featured?: boolean
}

// Type for list queries (less data)
export interface SanityCryptidListItem {
  _id: string
  name: string
  subhead?: string
  slug: SanitySlug
  scientificName?: string
  classification?: string
  location: string
  coordinates?: SanityGeopoint
  region: 'Appalachia' | 'Southeast' | 'Southern'
  /** State codes / "across-appalachia" — see src/lib/states.ts */
  states?: string[]
  dangerLevel: 'Low' | 'Medium' | 'High'
  description?: string
  image?: SanityImage
  imageAlt?: string
  gridImage?: SanityImage
  tags?: string[]
  featured?: boolean
}

// Type for map queries (minimal data with coordinates)
export interface SanityCryptidMapItem {
  _id: string
  name: string
  slug: SanitySlug
  location: string
  dangerLevel: 'Low' | 'Medium' | 'High'
  coordinates: SanityGeopoint
  description?: string
  gridImage?: SanityImage
}

// Anomaly types for the Anomalies Desk
export type AnomalyType = 'Lights' | 'Hauntings' | 'Curses' | 'Omen Events' | 'Sounds/Calls' | 'Weather Oddities' | 'Time Weirdness' | 'Places'
export type AnomalyStatus = 'Open File' | 'Active' | 'Cold' | 'Seasonal'
export type AnomalyRegion = 'TN' | 'NC' | 'VA' | 'WV' | 'KY' | 'GA' | 'SC' | 'AL'
export type AnomalySubRegion = 'Smokies' | 'Blue Ridge' | 'Cumberland' | 'Allegheny' | 'Shenandoah' | 'New River' | 'Ohio River'

export interface SanityWitnessAccount {
  _key: string
  witness: string
  date?: string
  account: string
}

export interface SanityAnomaly {
  /** Position in creation order (1 = oldest); rendered as AD-001. */
  fileNumber?: number
  firstDocumentedShort?: string
  _id: string
  _type: 'anomaly'
  name: string
  subhead?: string
  slug: SanitySlug
  location: string
  coordinates?: SanityGeopoint
  region: AnomalyRegion
  subRegion?: AnomalySubRegion
  anomalyType: AnomalyType
  status: AnomalyStatus
  firstDocumented?: string
  description?: string
  metaTitle?: string
  metaDescription?: string
  image?: SanityImage
  imageAlt?: string
  gridImage?: SanityImage
  tags?: string[]
  phenomenon?: string
  theories?: string
  frequency?: string
  witnesses?: SanityWitnessAccount[]
  relatedLocations?: string
  noteOnRecord?: string
  bureauNotes?: string
  safetyAdvisory?: string
  declassifiedBriefings?: SanityDeclassifiedBriefing[]
  fileAbstract?: string
  caseFileSections?: SanityCaseFileSection[]
  sightings?: SanitySighting[]
  sources?: SanitySource[]
}

// Type for anomaly list queries (less data)
export interface SanityAnomalyListItem {
  fileNumber?: number
  _id: string
  _createdAt?: string
  name: string
  subhead?: string
  slug: SanitySlug
  location: string
  coordinates?: SanityGeopoint
  region: AnomalyRegion
  subRegion?: AnomalySubRegion
  anomalyType: AnomalyType
  status: AnomalyStatus
  description?: string
  image?: SanityImage
  imageAlt?: string
  gridImage?: SanityImage
  tags?: string[]
  firstDocumented?: string
  firstDocumentedShort?: string
}

// ── Bulletin types ──────────────────────────────────────────

export type BulletinCategory =
  | 'field-terminology'
  | 'regional-analysis'
  | 'cultural-brief'
  | 'operational-notice'
  | 'case-file-bulletin'

export interface SanityBulletinListItem {
  _id: string
  title: string
  slug: SanitySlug
  bulletinNumber: string
  date: string
  category: BulletinCategory
  summary: string
  readTime?: string
  relatedCryptids?: Array<{ _id: string; name: string; slug: SanitySlug }>
}

export type BulletinFormat = 'standard' | 'specimen'

export interface SanitySpecimenPlate {
  _key: string
  asset?: { _ref: string }
  alt?: string
  caption?: string
  credit?: string
  dimensions?: { width: number; height: number }
  lqip?: string
}

// The object-record fields of a specimen-report bulletin (format: 'specimen').
export interface SanitySpecimenRecord {
  number?: string
  wallLabel?: string[]
  plates?: SanitySpecimenPlate[]
  accession?: Array<{ _key: string; label: string; value: string }>
  curatorsNote?: string
  status?: Array<{ _key: string; label: string; value: string; emphasis?: boolean }>
}

/** Every file in one state, for the roster on "State Files" bulletins. */
export interface StateRoster {
  cryptids: Pick<
    SanityCryptidListItem,
    '_id' | 'name' | 'slug' | 'location' | 'states' | 'dangerLevel'
  >[]
  anomalies: Pick<
    SanityAnomalyListItem,
    '_id' | 'name' | 'slug' | 'location' | 'anomalyType'
  >[]
}

export interface SanityBulletin extends SanityBulletinListItem {
  _type: 'bulletin'
  metaTitle?: string
  metaDescription?: string
  format?: BulletinFormat
  specimen?: SanitySpecimenRecord
  body?: unknown[]
  relatedAnomalies?: Array<{ _id: string; name: string; slug: SanitySlug }>
}

// Type for anomaly map queries
export interface SanityAnomalyMapItem {
  _id: string
  name: string
  slug: SanitySlug
  location: string
  anomalyType: AnomalyType
  status: AnomalyStatus
  coordinates: SanityGeopoint
  description?: string
  gridImage?: SanityImage
}

export type SocialPlatform =
  | 'instagram'
  | 'facebook'
  | 'tiktok'
  | 'bluesky'
  | 'youtube'
  | 'threads'
  | 'x'
  | 'email'
  | 'rss'

// ── RSS feed ─────────────────────────────────────────────────

export interface FeedItem {
  _type: 'cryptid' | 'anomaly' | 'bulletin'
  _id: string
  title: string
  slug: string
  summary?: string
  publishedAt: string
}

export interface LinkInBioLink {
  _key?: string
  label: string
  url: string
  description?: string
  badge?: string
}

export interface LinkInBioSocial {
  _key?: string
  platform: SocialPlatform
  url: string
}

export interface LatestCaseFile {
  _id: string
  _type: 'cryptid' | 'anomaly'
  name: string
  slug: string
  subhead?: string
  description?: string
  /** Anomaly type, or cryptid classification. */
  kind?: string
  /** Anomalies only. */
  status?: AnomalyStatus
  gridImage?: SanityImage
  imageAlt?: string
}

export interface SanityLinkInBio {
  _id: string
  _type: 'linkInBio'
  tagline: string
  pinnedNote?: string
  links: LinkInBioLink[]
  socials?: LinkInBioSocial[]
}

// ── Homepage: Anomalies Desk band (singleton) ───────────────

export interface SanityHomepageAnomaliesDesk {
  eyebrow: string
  headline: string
  intro: string
  typedLine?: string
  countSuffix?: string
  buttonLabel: string
  briefingBulletin?: { title: string; slug: SanitySlug } | null
  featuredAnomaly?: SanityAnomalyListItem | null
  featureHeadline?: string
  featureHeadlineEmphasis?: string
  featureRules?: string[]
  featureBlurb?: string
  featureImage?: (SanityImage & { alt?: string }) | null
}

// ── Events directory ────────────────────────────────────────

export type EventKind = 'festival' | 'conference'
export type EventAdmission = 'free' | 'ticketed' | 'mixed'

export interface SanityEventEdition {
  _key: string
  year: number
  /** YYYY-MM-DD. Only missing on past years whose exact dates weren't found. */
  startDate?: string
  endDate?: string
  /** Lowest general-admission price in USD, from the organizer's ticket page. */
  ticketPrice?: number
  /** YYYY-MM-DD the organizer put tickets on sale, when known. */
  ticketsOnSale?: string
  verifiedAt: string
  sourceUrl: string
}

export interface SanityEventSubject {
  _id: string
  _type: 'cryptid' | 'anomaly'
  name: string
  slug: SanitySlug
  image?: SanityImage
}

export interface SanityEventPerformer {
  name: string
  kind?: 'person' | 'group'
}

export interface SanityEvent {
  _id: string
  _updatedAt: string
  name: string
  slug: SanitySlug
  kind: EventKind
  /** Short chip label for what the event celebrates. */
  legend: string
  subjects?: SanityEventSubject[]
  summary?: string
  town: string
  state: string
  organizer?: string
  officialUrl?: string
  admission?: EventAdmission
  familyFriendly?: boolean
  /** Announced headline guests; feeds Event `performer` markup. */
  performers?: SanityEventPerformer[]
  /** 1–12. Files the event until this year's dates are out. */
  usualMonth: number
  usualTiming: string
  editions?: SanityEventEdition[]
  lastCheckedAt?: string
}

// ── Standing files ──────────────────────────────────────────

export type StandingFileStatus = 'open' | 'in-preparation'

/** A standing file as listed on the index, the homepage band and the "Other standing files" strip. */
export interface SanityStandingFileListItem {
  _id: string
  sfNumber: string
  title: string
  slug: string
  status: StandingFileStatus
  revisedAt: string
  summary: string
  /** Case file names in card order (missing references dropped). */
  members: string[]
}

/** One gathered case file, with the reference resolved. */
export interface SanityStandingFileEntry {
  _key: string
  placeLabel?: string
  /** The entry's own blurb, else the case file's description. */
  blurb?: string
  file: {
    _id: string
    _type: 'cryptid' | 'anomaly'
    name: string
    slug: string
    /** Cryptid classification or anomaly type, for the card label. */
    kind?: string
  }
}

export interface SanityGlossaryEntry {
  _key: string
  term: string
  definition: unknown[]
}

export interface SanityStandingFile extends SanityStandingFileListItem {
  _updatedAt: string
  subtitle?: string
  topicLabel?: string
  lede: unknown[]
  shortAnswer?: string
  caseFiles: SanityStandingFileEntry[]
  body: unknown[]
  glossary?: SanityGlossaryEntry[]
  relatedBulletins?: SanityBulletinListItem[]
  eventsMatch?: { refs?: string[]; legends?: string[] }
  eventsFallback?: Array<{ _key: string; name: string; town?: string; cadence?: string }>
  recommendations?: string[]
  reportPrompt?: string
  statusLine?: string
  metaTitle: string
  metaDescription: string
  ogImage?: SanityImage & { alt?: string }
}

/** An upcoming event matched to a standing file, with its next edition. */
export interface StandingFileEvent {
  _id: string
  name: string
  town: string
  state: string
  slug: string
  next: { startDate: string; endDate?: string; year: number }
}

/** What a cryptid or anomaly page needs to link back to the standing files it is in. */
export interface StandingFileBacklink {
  _id: string
  sfNumber: string
  title: string
  topicLabel?: string
  slug: string
  fileCount: number
  siblings: Array<{ _id: string; name: string; slug: string; type: 'cryptid' | 'anomaly'; kind?: string }>
}

/** The "lore behind it" line on event pages. */
export interface StandingFileEventLink {
  _id: string
  sfNumber: string
  title: string
  topicLabel?: string
  slug: string
}
