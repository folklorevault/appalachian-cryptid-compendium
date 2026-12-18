// Shared wording and paths for standing files (SF-###), so the hub page, the
// homepage band, case file backlinks and event pages all say the same thing.

import type { StandingFileStatus } from "@/types/sanity";

export const STANDING_FILES_PATH = "/standing-files";

export const standingFilePath = (slug: string) => `${STANDING_FILES_PATH}/${slug}`;

/** Anchor on the index page that answers "What is a standing file?". */
export const WHAT_IS_A_STANDING_FILE = `${STANDING_FILES_PATH}#what-is-a-standing-file`;

export const DEFAULT_STATUS_LINE = "File status: Open. Monitoring: Active.";

export const DEFAULT_REPORT_PROMPT = "Seen something that belongs in this file?";

/**
 * How case files and events link back to a hub. The anchor-text rule: the hub
 * links to each file by its name; files link back with the hub's topic
 * wording ("more Appalachian Bigfoot files"), never with a creature name.
 */
export const topicOf = (file: { topicLabel?: string; title: string }) =>
  file.topicLabel?.trim() || file.title;

export const isOpen = (status: StandingFileStatus) => status === "open";

export const fileCountLabel = (n: number) => `${n} case ${n === 1 ? "file" : "files"}`;

/** Case file URL from its document type: /cryptid/{slug} or /anomaly/{slug}. */
export const caseFilePath = (type: "cryptid" | "anomaly", slug: string) => `/${type}/${slug}`;

/**
 * The cream "filed card" on paper: hard offset shadow, ink border. Tokens
 * only, so it inverts with Night Shift.
 */
export const FILED_CARD =
  "rounded-sm border-2 border-foreground/70 bg-card text-card-foreground shadow-offset transition-shadow duration-200";
