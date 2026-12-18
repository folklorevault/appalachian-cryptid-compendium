import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import crypto from "crypto";

// Sanity webhook handler — revalidates affected pages when content changes
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Verify the webhook secret — reject if missing or mismatched
    const expectedSecret = process.env.SANITY_WEBHOOK_SECRET;
    if (!expectedSecret) {
      console.error("SANITY_WEBHOOK_SECRET not configured — rejecting revalidation request");
      return NextResponse.json({ error: "Server configuration error" }, { status: 500 });
    }

    const secret = request.headers.get("x-sanity-webhook-secret");
    const expectedBuffer = Buffer.from(expectedSecret, "utf-8");
    const secretBuffer = Buffer.from(secret || "", "utf-8");
    const normalizedSecretBuffer = Buffer.alloc(expectedBuffer.length);
    secretBuffer.copy(normalizedSecretBuffer, 0, 0, expectedBuffer.length);
    const secretsEqual = crypto.timingSafeEqual(expectedBuffer, normalizedSecretBuffer);
    const isMatch = secretBuffer.length === expectedBuffer.length && secretsEqual;

    if (!isMatch) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const type = body._type;
    const slug = body.slug?.current;

    if (type === "cryptid") {
      revalidateTag("cryptids", "max");
      if (slug) {
        revalidateTag(`cryptid-${slug}`, "max");
      }
    } else if (type === "anomaly") {
      revalidateTag("anomalies", "max");
      if (slug) {
        revalidateTag(`anomaly-${slug}`, "max");
      }
    } else if (type === "homepageAnomaliesDesk") {
      revalidateTag("homepageAnomaliesDesk", "max");
    } else if (type === "linkInBio") {
      revalidateTag("linkInBio", "max");
    } else if (type === "bulletin") {
      revalidateTag("bulletins", "max");
      if (slug) {
        revalidateTag(`bulletin-${slug}`, "max");
      }
      // Bulletins reference cryptid + anomaly case files (relatedCryptids/
      // relatedAnomalies). Those pages render a reciprocal "Referenced in
      // Bulletins" section, so a bulletin change must also refresh them —
      // otherwise the backlinks never appear on the referenced pages.
      revalidateTag("cryptids", "max");
      revalidateTag("anomalies", "max");
    } else if (type === "event") {
      revalidateTag("events", "max");
      if (slug) {
        revalidateTag(`event-${slug}`, "max");
      }
      // Events reference case files (subjects), which render a "Where to
      // celebrate" box — refresh them the same way bulletin backlinks are.
      revalidateTag("cryptids", "max");
      revalidateTag("anomalies", "max");
    } else if (type === "standingFile") {
      revalidateTag("standingFiles", "max");
      if (slug) {
        revalidateTag(`standingFile-${slug}`, "max");
      }
      // Case file pages ("Cross-referenced in"), event pages ("The lore
      // behind it") and the homepage band read standing files through fetches
      // tagged "standingFiles", so the tag above refreshes them as well.
    } else {
      // For unknown types, revalidate everything
      revalidateTag("sanity", "max");
    }

    return NextResponse.json({
      revalidated: true,
      type,
      slug,
    });
  } catch (error) {
    console.error("Revalidation error:", error);
    return NextResponse.json(
      { error: "Revalidation failed" },
      { status: 500 }
    );
  }
}
