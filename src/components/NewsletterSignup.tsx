"use client";

import { useState } from "react";
import { Stamp } from "@/components/Stamp";
import { Send, CheckCircle } from "lucide-react";

type SignupState = "idle" | "submitting" | "success" | "error";

interface NewsletterSignupProps {
  variant?: "full" | "compact" | "inline";
  initialEmail?: string;
}

function useNewsletterForm(initialEmail = "") {
  const [email, setEmail] = useState(initialEmail);
  const [state, setState] = useState<SignupState>("idle");
  const [errorMsg, setErrorMsg] = useState("");
  // Honeypot: hidden field that bots auto-fill
  const [website, setWebsite] = useState("");
  // Timing: record when the form was rendered
  const [loadedAt] = useState(() => Date.now());

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Honeypot check — silently "succeed" so bots don't retry
    if (website) {
      setState("success");
      return;
    }

    if (!email || !email.includes("@")) {
      setErrorMsg("A valid transmission address is required.");
      setState("error");
      return;
    }

    setState("submitting");
    setErrorMsg("");

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, _t: loadedAt }),
      });

      const data = await res.json();

      if (data.success) {
        setState("success");
      } else {
        setErrorMsg(data.error || "Transmission failed. Try again.");
        setState("error");
      }
    } catch {
      setErrorMsg("Transmission failed. Try again.");
      setState("error");
    }
  };

  return { email, setEmail, state, setState, errorMsg, website, setWebsite, handleSubmit };
}

// ─── COMPACT VARIANT ───────────────────────────────────────
// Slim inline strip for detail pages - no clips, stamps, or letterhead

const CompactSignup = ({ initialEmail }: { initialEmail?: string }) => {
  const { email, setEmail, state, setState, errorMsg, website, setWebsite, handleSubmit } = useNewsletterForm(initialEmail);

  if (state === "success") {
    return (
      <div role="status" aria-live="polite" className="newsletter-paper memo-paper max-w-[34rem] mx-auto border border-border/40 rounded-sm px-5 py-4">
        <div className="flex items-center gap-3">
          <CheckCircle className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
          <p className="text-sm font-typewriter text-foreground/80 wrap-anywhere">
            Welcome to the Bureau. We’ll send new case files to your inbox.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="newsletter-paper memo-paper max-w-[34rem] mx-auto border border-border/40 rounded-sm px-5 py-4">
      <p className="text-xs uppercase tracking-widest text-muted-foreground font-typewriter mb-3">
        Get notified when new cryptids are added to the guide
      </p>
      <form action="/api/newsletter" method="POST" onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
        {/* Honeypot — visually hidden, traps bots */}
        <div aria-hidden="true" style={{ position: "absolute", left: "-9999px" }} tabIndex={-1}>
          <label htmlFor="website-compact">Website</label>
          <input id="website-compact" type="text" name="website" autoComplete="off" tabIndex={-1} value={website} onChange={(e) => setWebsite(e.target.value)} />
        </div>
        <div className="flex-1">
          <label htmlFor="newsletter-email-compact" className="sr-only">Email address</label>
          <input
            id="newsletter-email-compact"
            name="email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (state === "error") setState("idle");
            }}
            placeholder="your email address"
            aria-invalid={state === "error" || undefined}
            aria-describedby={state === "error" && errorMsg ? "newsletter-compact-error" : undefined}
            className="newsletter-input w-full bg-transparent border-0 border-b-2 border-dashed border-foreground/60 rounded-none px-0 py-1.5 font-typewriter text-sm text-foreground placeholder:text-muted-foreground/40 focus:outline-hidden focus:border-solid focus:border-primary focus:bg-primary/5 transition-colors"
            disabled={state === "submitting"}
          />
          {state === "error" && errorMsg && (
            <p id="newsletter-compact-error" role="alert" className="text-xs text-destructive font-typewriter mt-1 uppercase tracking-wider">
              {errorMsg}
            </p>
          )}
        </div>
        <button
          type="submit"
          disabled={state === "submitting"}
          className="newsletter-stamp-btn self-end sm:self-auto inline-flex items-center gap-1.5 px-4 py-1.5 border-[3px] border-primary rounded-sm font-bold uppercase tracking-widest text-xs font-display text-primary shadow-[inset_0_0_0_1.5px_hsl(var(--primary))] hover:bg-primary/10 active:bg-primary/20 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
          style={{ transform: "rotate(-1deg)" }}
        >
          <span
            className="flex items-center gap-1.5"
            style={{ filter: "url(#__svg-stamp-texture)" }}
          >
            {state === "submitting" ? (
              <>Processing...</>
            ) : (
              <>
                <Send className="h-3 w-3" />
                Register
              </>
            )}
          </span>
        </button>
      </form>
    </div>
  );
};

// ─── INLINE VARIANT ────────────────────────────────────────
// Label, field and button straight on the page - no paper card

const InlineSignup = ({ initialEmail }: { initialEmail?: string }) => {
  const { email, setEmail, state, setState, errorMsg, website, setWebsite, handleSubmit } = useNewsletterForm(initialEmail);

  if (state === "success") {
    return (
      <p role="status" aria-live="polite" className="flex items-center gap-3 text-sm text-foreground">
        <CheckCircle className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
        Welcome to the Bureau. We’ll send new case files to your inbox.
      </p>
    );
  }

  const hasError = state === "error" && Boolean(errorMsg);

  return (
    <form action="/api/newsletter" method="POST" onSubmit={handleSubmit} className="w-full">
      {/* Honeypot — visually hidden, traps bots */}
      <div aria-hidden="true" style={{ position: "absolute", left: "-9999px" }} tabIndex={-1}>
        <label htmlFor="website-inline">Website</label>
        <input id="website-inline" type="text" name="website" autoComplete="off" tabIndex={-1} value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>
      <label htmlFor="newsletter-email-inline" className="mb-2 block text-sm text-foreground">
        Get notified when new cryptids are added to the guide
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          id="newsletter-email-inline"
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (state === "error") setState("idle");
          }}
          placeholder="your email address"
          aria-invalid={hasError || undefined}
          aria-describedby={hasError ? "newsletter-inline-error" : undefined}
          className="h-11 min-w-0 flex-1 rounded-sm border border-muted-foreground bg-card px-3 font-typewriter text-base sm:text-sm text-foreground placeholder:text-muted-foreground max-sm:flex-none"
          disabled={state === "submitting"}
        />
        <button
          type="submit"
          disabled={state === "submitting"}
          className="inline-flex min-h-11 shrink-0 items-center justify-center self-start rounded-sm border-2 border-primary px-5 font-display font-bold text-sm uppercase tracking-type text-primary hover:bg-primary/10 active:bg-primary/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {state === "submitting" ? "Processing..." : "Register"}
        </button>
      </div>
      {hasError && (
        <p id="newsletter-inline-error" role="alert" className="mt-2 text-sm text-destructive">
          {errorMsg}
        </p>
      )}
    </form>
  );
};

// ─── FULL VARIANT ──────────────────────────────────────────
// Complete memo-paper form with stamps, clips, and letterhead

const FullSignup = () => {
  const { email, setEmail, state, setState, errorMsg, website, setWebsite, handleSubmit } = useNewsletterForm();

  // Success state - receipt style
  if (state === "success") {
    return (
      <div className="max-w-xl mx-auto">
        <div className="relative" style={{ transform: "rotate(-0.3deg)" }}>
          <div className="paper-clip" aria-hidden="true" />

          <div className="newsletter-paper memo-paper border border-border/40 rounded-sm p-6 pt-8 pl-10 relative overflow-hidden">
            {/* Hole punches */}
            <div className="hole-punch" style={{ top: "30px" }} aria-hidden="true" />
            <div className="hole-punch" style={{ top: "50%", transform: "translateY(-50%)" }} aria-hidden="true" />
            <div className="hole-punch" style={{ bottom: "30px" }} aria-hidden="true" />

            {/* Confirmed stamp */}
            <div className="absolute top-6 right-6 z-20">
              <Stamp
                text="Received"
                variant="primary"
                rotation={-8}
                className="text-sm px-4 py-1.5"
              />
            </div>

            {/* Form ref */}
            <div className="memo-form-ref absolute top-3 right-4 text-right">
              Form No. ACD-104R<br />
              Rev. 06/1973
            </div>

            {/* Letterhead */}
            <div className="memo-header">
              <div className="memo-letterhead">
                Appalachian Cryptid Division<br />
                Department of Unexplained Phenomena
              </div>
              <div className="memo-title mt-3">
                Welcome to the Bureau
              </div>
            </div>

            {/* Confirmation content */}
            <div role="status" aria-live="polite" className="flex items-start gap-3 mt-4 mb-4">
              <CheckCircle className="h-5 w-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
              <div className="memo-body text-sm leading-relaxed wrap-anywhere">
                Your address is on the roster. New case files and Bureau dispatches
                will arrive from hello@<wbr />news.<wbr />appalachiancryptid.com.
              </div>
            </div>

            {/* Email display */}
            <div className="bg-muted/30 border border-border rounded p-3 font-typewriter">
              <div className="text-xs text-muted-foreground uppercase tracking-widest mb-1">
                Registered Address
              </div>
              <div className="text-sm tracking-wider">
                {email}
              </div>
            </div>

            {/* Footer */}
            <div className="mt-5 pt-3 border-t border-dashed border-foreground/20">
              <p className="memo-footer">
                For Official Use Only — Distribution Restricted
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Default form state
  return (
    <div className="max-w-xl mx-auto">
      <div className="relative" style={{ transform: "rotate(0.4deg)" }}>
        {/* Paper Clip */}
        <div className="paper-clip" aria-hidden="true" />

        {/* Main Paper */}
        <div className="newsletter-paper memo-paper border border-border/40 rounded-sm p-6 pt-8 pl-10 relative overflow-hidden">
          {/* Three-hole punch marks */}
          <div className="hole-punch" style={{ top: "30px" }} aria-hidden="true" />
          <div className="hole-punch" style={{ top: "50%", transform: "translateY(-50%)" }} aria-hidden="true" />
          <div className="hole-punch" style={{ bottom: "30px" }} aria-hidden="true" />

          {/* Form ref number */}
          <div className="memo-form-ref absolute top-3 right-4 text-right">
            Form No. ACD-104<br />
            Rev. 06/1973
          </div>

          {/* Letterhead */}
          <div className="memo-header max-sm:mt-6">
            <div className="memo-letterhead">
              Appalachian Cryptid Division<br />
              Department of Unexplained Phenomena
            </div>
          </div>

          {/* Directive title — the memo's only heading; host pages add none of their own */}
          <div className="mt-4 mb-3 relative z-2">
            <h2 className="text-xl font-bold text-foreground font-display uppercase tracking-wide">
              Standing Order: Register for Bureau Dispatches
            </h2>
          </div>

          {/* Body text */}
          <div className="memo-body text-xs leading-relaxed mb-5">
            All field operatives and interested civilians are directed to register
            their transmission address with the Bureau. You will be notified of new
            case file additions, updated threat assessments, field advisories, and
            reclassification notices as they are processed.
          </div>

          {/* Form */}
          <form action="/api/newsletter" method="POST" onSubmit={handleSubmit} className="relative z-2">
            {/* Honeypot — visually hidden, traps bots */}
            <div aria-hidden="true" style={{ position: "absolute", left: "-9999px" }} tabIndex={-1}>
              <label htmlFor="website-full">Website</label>
              <input id="website-full" type="text" name="website" autoComplete="off" tabIndex={-1} value={website} onChange={(e) => setWebsite(e.target.value)} />
            </div>
            {/* Email input - typewriter style with dotted underline */}
            <div className="mb-4">
              <label htmlFor="newsletter-email-full" className="block text-xs uppercase tracking-widest text-muted-foreground font-typewriter mb-2">
                Transmission Address (Email)
              </label>
              <div className="relative">
                <input
                  id="newsletter-email-full"
                  name="email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (state === "error") setState("idle");
                  }}
                  placeholder="operative.email@field-office.gov"
                  aria-invalid={state === "error" || undefined}
                  aria-describedby={state === "error" && errorMsg ? "newsletter-full-error" : undefined}
                  className="newsletter-input w-full bg-transparent border-0 border-b-2 border-dashed border-foreground/60 rounded-none px-0 py-2 font-typewriter text-sm text-foreground placeholder:text-muted-foreground/40 focus:outline-hidden focus:border-solid focus:border-primary focus:bg-primary/5 transition-colors"
                  disabled={state === "submitting"}
                />
              </div>
              {state === "error" && errorMsg && (
                <p id="newsletter-full-error" role="alert" className="text-xs text-destructive font-typewriter mt-1.5 uppercase tracking-wider">
                  {errorMsg}
                </p>
              )}
            </div>

            {/* Submit row — Form 104 stamp sits in flow beside the button so it can't collide with the clip, form ref, or disclaimer */}
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
              <button
                type="submit"
                disabled={state === "submitting"}
                className="newsletter-stamp-btn group relative inline-flex items-center gap-2 px-6 py-2.5 border-4 border-primary rounded-sm font-bold uppercase tracking-widest text-sm font-display text-primary shadow-[inset_0_0_0_2px_hsl(var(--primary))] hover:bg-primary/10 active:bg-primary/20 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ transform: "rotate(-1deg)" }}
              >
                <span
                  className="block"
                  style={{ filter: "url(#__svg-stamp-texture)" }}
                >
                  {state === "submitting" ? (
                    <>Processing...</>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Send className="h-3.5 w-3.5" />
                      Register
                    </span>
                  )}
                </span>
              </button>
              {/* Decorative, like the site's other stamps: keep it out of the form's reading order */}
              <span aria-hidden="true">
                <Stamp
                  text="Form 104: Roster Addition"
                  variant="danger"
                  rotation={-6}
                  className="text-xs px-2 py-0.5 opacity-50 border-2"
                />
              </span>
            </div>
          </form>

          {/* Disclaimer */}
          <div className="mt-5 pt-3 border-t border-dashed border-foreground/20">
            <p className="memo-footer">
              Bureau dispatches are infrequent and classified. Unsubscribe at any time.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── EXPORT ────────────────────────────────────────────────

export const NewsletterSignup = ({ variant = "full", initialEmail }: NewsletterSignupProps) => {
  if (variant === "compact") return <CompactSignup initialEmail={initialEmail} />;
  if (variant === "inline") return <InlineSignup initialEmail={initialEmail} />;
  return <FullSignup />;
};
