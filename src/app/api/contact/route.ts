import { NextRequest, NextResponse } from "next/server";
import { checkBotId } from "botid/server";
import { CONTACT_EMAIL, CONTACT_LIMITS, CONTACT_TOPICS, type ContactTopic } from "@/lib/contact";

const SANITY_PROJECT_ID = "8thljucm";
const SANITY_DATASET = "production";
const SANITY_API_VERSION = "2024-01-01";
// 5,000 characters of multibyte text plus the other fields, with headroom.
const MAX_REQUEST_BODY_BYTES = 32 * 1024;

const SEND_FAILED =
  "Your message didn’t go through. Please try again, or email the Bureau directly.";

const generateId = () =>
  Date.now().toString(36) + Math.random().toString(36).substring(2, 8);

async function parseJsonBodyWithLimit(request: NextRequest) {
  const contentLength = request.headers.get("content-length");
  if (contentLength) {
    const parsedLength = Number.parseInt(contentLength, 10);
    if (Number.isFinite(parsedLength) && parsedLength > MAX_REQUEST_BODY_BYTES) {
      return { error: "Your message is too long. Please shorten it.", status: 413 as const };
    }
  }
  if (!request.body) {
    return { error: "Invalid request body.", status: 400 as const };
  }

  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let bodyText = "";
  let totalBytes = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    totalBytes += value.byteLength;
    if (totalBytes > MAX_REQUEST_BODY_BYTES) {
      return { error: "Your message is too long. Please shorten it.", status: 413 as const };
    }
    bodyText += decoder.decode(value, { stream: true });
  }
  bodyText += decoder.decode();

  let body: unknown;
  try {
    body = JSON.parse(bodyText);
  } catch {
    return { error: "Invalid JSON body.", status: 400 as const };
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Invalid request body.", status: 400 as const };
  }
  return { body: body as Record<string, unknown> };
}

/** Trimmed string, or undefined for anything that isn't a non-empty string. */
const text = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : undefined);

/** The name goes into a subject line and a Reply-To display name: one line only. */
const oneLine = (s: string) => s.replace(/[\r\n\t]+/g, " ").replace(/\s{2,}/g, " ");

/** Display name for Reply-To: no characters that change how the header parses. */
const displayName = (s: string) => oneLine(s).replace(/[<>",;:\\]/g, "").trim() || "Visitor";

/**
 * One plain address. Commas, semicolons, angle brackets and quotes are refused
 * because in a Reply-To header they could smuggle in extra recipients.
 */
const EMAIL_RE = /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/;

const escapeHtml = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

interface ContactMessage {
  name: string;
  email: string;
  topic: ContactTopic;
  message: string;
}

function renderEmail(m: ContactMessage, submittedAt: Date) {
  const when = submittedAt.toLocaleString("en-US", {
    timeZone: "America/New_York",
    dateStyle: "medium",
    timeStyle: "short",
  });
  const row = (label: string, value: string) =>
    `<tr><td style="padding:4px 16px 4px 0;color:#6b6257;vertical-align:top;white-space:nowrap">${label}</td><td style="padding:4px 0">${value}</td></tr>`;

  // Everything the visitor typed is escaped: it is untrusted HTML otherwise.
  return `<div style="font-family:Georgia,serif;font-size:16px;line-height:1.5;color:#2b2620">
<table style="border-collapse:collapse;font-size:14px;margin-bottom:20px">
${row("From", `${escapeHtml(m.name)} &lt;${escapeHtml(m.email)}&gt;`)}
${row("Topic", escapeHtml(m.topic))}
${row("Sent", `${escapeHtml(when)} ET`)}
</table>
<div style="white-space:pre-wrap;border-top:1px solid #d8cfc0;padding-top:16px">${escapeHtml(m.message)}</div>
<p style="font-size:12px;color:#6b6257;margin-top:24px">Sent from the contact form at appalachiancryptid.com/contact. Reply to this email to answer ${escapeHtml(m.name)} directly.</p>
</div>`;
}

/**
 * Deliver the message to the Bureau inbox through Sequenzy's transactional
 * API. Transactional sends don't create a subscriber, so writing in never adds
 * anyone to the mailing list. Returns whether Sequenzy accepted the send.
 */
async function sendToInbox(m: ContactMessage, submittedAt: Date): Promise<boolean> {
  const apiKey = process.env.SEQUENZY_TRANSACTIONAL_KEY;
  if (!apiKey) {
    console.error("[contact] SEQUENZY_TRANSACTIONAL_KEY not configured: message NOT delivered");
    return false;
  }

  try {
    const response = await fetch("https://api.sequenzy.com/api/v1/transactional/send", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        to: CONTACT_EMAIL,
        subject: `Contact form: ${m.topic}, from ${oneLine(m.name)}`,
        body: renderEmail(m, submittedAt),
        // From uses the workspace default sender (news.appalachiancryptid.com).
        replyTo: m.email,
        replyToName: displayName(m.name),
        // A note to ourselves: no open pixel, and no rewriting of links the
        // visitor pasted into their message.
        trackingSettings: { openTracking: false, clickTracking: false },
      }),
    });

    if (!response.ok) {
      console.error("[contact] Sequenzy send failed:", response.status, await response.text());
      return false;
    }
    return true;
  } catch (error) {
    console.error("[contact] Sequenzy send threw:", error);
    return false;
  }
}

/**
 * Keep a private backup copy in Sanity, with whether the email went out. A
 * contactMessage with emailDelivered: false is one that never reached the
 * inbox. Returns whether Sanity confirmed the write.
 */
async function saveBackup(
  m: ContactMessage,
  submittedAt: Date,
  emailDelivered: boolean
): Promise<boolean> {
  const sanityToken = process.env.SANITY_API_TOKEN;
  if (!sanityToken) {
    console.error("[contact] SANITY_API_TOKEN not configured: backup copy NOT saved");
    return false;
  }

  const documentId = `contact-message-${generateId()}`;
  try {
    const response = await fetch(
      `https://${SANITY_PROJECT_ID}.api.sanity.io/v${SANITY_API_VERSION}/data/mutate/${SANITY_DATASET}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sanityToken}`,
        },
        body: JSON.stringify({
          mutations: [
            {
              create: {
                // A draft on purpose. The dataset is public and only documents
                // with a dot in their _id need a token to read, so a published
                // message would expose the sender's name and email. Publish is
                // removed for this type in the studio's sanity.config.ts.
                _id: `drafts.${documentId}`,
                _type: "contactMessage",
                status: "new",
                ...m,
                emailDelivered,
                submittedAt: submittedAt.toISOString(),
              },
            },
          ],
        }),
      }
    );
    if (!response.ok) {
      console.error("[contact] Sanity backup failed:", response.status, await response.text());
      return false;
    }
    console.log(`[contact] saved ${documentId} (emailDelivered: ${emailDelivered})`);
    return true;
  } catch (error) {
    console.error("[contact] Sanity backup threw:", error);
    return false;
  }
}

const fakeSuccess = () => NextResponse.json({ success: true }, { status: 201 });
const badRequest = (error: string) => NextResponse.json({ error }, { status: 400 });

export async function POST(request: NextRequest) {
  try {
    // BotID check. Log every verdict so a mass-block (e.g. a CSP change
    // starving the BotID challenge, as happened 2026-03-31) shows up in logs.
    // If this only ever prints "BLOCKED", real messages are being dropped.
    const verification = await checkBotId();
    console.log(`[botid] /api/contact verdict: ${verification.isBot ? "BLOCKED" : "allowed"}`);
    if (verification.isBot) return fakeSuccess();

    const parsed = await parseJsonBodyWithLimit(request);
    if ("error" in parsed) {
      return NextResponse.json({ error: parsed.error }, { status: parsed.status });
    }
    const body = parsed.body;

    // Honeypot and timing checks: fake success so bots don't retry.
    if (body.website) return fakeSuccess();
    if (typeof body._t === "number" && Date.now() - body._t < 3000) return fakeSuccess();

    const name = text(body.name);
    const email = text(body.email);
    const message = text(body.message);
    const topic = CONTACT_TOPICS.find((t) => t === body.topic);

    if (!name) return badRequest("Please add your name.");
    if (!email || !EMAIL_RE.test(email)) {
      return badRequest("Please add an email address the Bureau can reply to.");
    }
    if (!topic) return badRequest("Please choose what you’re writing about.");
    if (!message) return badRequest("Please write a message.");
    if (
      name.length > CONTACT_LIMITS.name ||
      email.length > CONTACT_LIMITS.email ||
      message.length > CONTACT_LIMITS.message
    ) {
      return badRequest("One of the answers is too long. Please shorten it.");
    }

    const m: ContactMessage = { name, email, topic, message };
    const submittedAt = new Date();

    // Send first, then record the outcome in the backup copy.
    const delivered = await sendToInbox(m, submittedAt);
    await saveBackup(m, submittedAt, delivered);

    // Say "sent" only when the email actually went out. A backup copy alone
    // isn't enough: nobody is watching Sanity for new messages.
    if (!delivered) {
      return NextResponse.json({ error: SEND_FAILED }, { status: 502 });
    }
    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error("[contact] unexpected error:", error);
    return NextResponse.json({ error: SEND_FAILED }, { status: 500 });
  }
}
