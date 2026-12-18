// The Bureau's one inbox. Lives outside the client components so server
// components (Footer, /contact) can read the value, not a client reference.
export const CONTACT_EMAIL = "dispatch@appalachiancryptid.com";

export const contactMailto = (subject?: string) =>
  `mailto:${CONTACT_EMAIL}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`;

// Topics for the /contact form. The first five match the "What to write about"
// rows (and their mailto subjects), so a message arrives pre-sorted either way.
// /api/contact rejects anything not on this list.
export const CONTACT_TOPICS = [
  "Press",
  "Collaboration or invitation",
  "Correction",
  "Privacy request",
  "Shop support",
  "Something else",
] as const;

export type ContactTopic = (typeof CONTACT_TOPICS)[number];

export const CONTACT_LIMITS = {
  name: 100,
  email: 254,
  message: 5000,
} as const;
