"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { EmailLink } from "@/components/ContactEmail";
import { analytics } from "@/lib/analytics";
import { CONTACT_LIMITS, CONTACT_TOPICS } from "@/lib/contact";

const emailLooksValid = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

const EMPTY = { name: "", email: "", topic: "", message: "" };

export function ContactForm() {
  const [loadedAt] = useState(() => Date.now());
  const [honeypot, setHoneypot] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // True when the send itself failed (not a validation problem): offer email.
  const [offerEmail, setOfferEmail] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [f, setF] = useState(EMPTY);

  const set = (key: keyof typeof f, value: string) => {
    setF((prev) => ({ ...prev, [key]: value }));
    setError(null);
    setOfferEmail(false);
  };

  if (sentTo) {
    return (
      <div
        role="status"
        className="max-w-2xl rounded-sm border border-border border-t-4 border-t-primary bg-card px-6 py-6"
      >
        <h3 className="mb-2 font-display text-xl font-bold text-card-foreground">Message sent.</h3>
        <p className="mb-4 text-base leading-relaxed text-muted-foreground">
          It’s in the Bureau inbox. I read every message myself and reply within a few business
          days, to <span className="text-foreground">{sentTo}</span>.
        </p>
        <button
          type="button"
          onClick={() => {
            setF(EMPTY);
            setSentTo(null);
          }}
          className="font-typewriter text-xs tracking-type text-primary border-b border-dotted border-primary/60 hover:border-solid"
        >
          Send another message
        </button>
      </div>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.name.trim()) return setError("Please add your name.");
    if (!emailLooksValid(f.email)) return setError("Please add an email address the Bureau can reply to.");
    if (!f.topic) return setError("Please choose what you’re writing about.");
    if (!f.message.trim()) return setError("Please write a message.");
    if (honeypot) {
      setSentTo(f.email.trim()); // bots get a fake success so they don't retry
      return;
    }

    setSending(true);
    setError(null);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...f, website: honeypot, _t: loadedAt }),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        setOfferEmail(response.status >= 500);
        throw new Error(
          data?.error ||
            "Your message didn’t go through. Please try again, or email the Bureau directly."
        );
      }
      analytics.trackEvent("contact_form_submit", { topic: f.topic });
      setSentTo(f.email.trim());
    } catch (err) {
      // No success screen unless the server confirmed the email went out.
      analytics.trackEvent("contact_form_error", { topic: f.topic });
      if (!(err instanceof Error) || err.name === "TypeError") setOfferEmail(true); // network failure
      setError((err as Error).message);
    } finally {
      setSending(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="max-w-2xl space-y-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="contact-name">Name</Label>
          <Input
            id="contact-name"
            value={f.name}
            onChange={(e) => set("name", e.target.value)}
            maxLength={CONTACT_LIMITS.name}
            autoComplete="name"
            required
            aria-required="true"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="contact-email">Email</Label>
          <Input
            id="contact-email"
            type="email"
            value={f.email}
            onChange={(e) => set("email", e.target.value)}
            maxLength={CONTACT_LIMITS.email}
            autoComplete="email"
            required
            aria-required="true"
            aria-describedby="contact-email-note"
          />
        </div>
      </div>
      <p id="contact-email-note" className="-mt-3 text-xs text-muted-foreground">
        Used only to reply to you. Writing in doesn’t add you to the newsletter.
      </p>

      <fieldset>
        <legend className="mb-2 font-typewriter text-tag uppercase tracking-label text-muted-foreground">
          What it’s about
        </legend>
        <div className="flex flex-wrap gap-2">
          {CONTACT_TOPICS.map((t) => (
            <label
              key={t}
              className={`cursor-pointer rounded-sm border px-3 py-2 font-typewriter text-xs tracking-type transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 ${
                f.topic === t
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border text-muted-foreground hover:border-foreground/40"
              }`}
            >
              <input
                type="radio"
                name="topic"
                value={t}
                checked={f.topic === t}
                onChange={() => set("topic", t)}
                className="sr-only"
              />
              {t}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="space-y-2">
        <Label htmlFor="contact-message">Message</Label>
        <Textarea
          id="contact-message"
          value={f.message}
          onChange={(e) => set("message", e.target.value)}
          maxLength={CONTACT_LIMITS.message}
          rows={7}
          required
          aria-required="true"
        />
      </div>

      {/* Honeypot: hidden from people and screen readers, filled in by bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      {error && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {error}
          {offerEmail && (
            <>
              {" "}
              <EmailLink
                location="contact_form_error"
                subject={f.topic || undefined}
                className="underline underline-offset-2 hover:no-underline"
              >
                Email the Bureau
              </EmailLink>
            </>
          )}
        </p>
      )}

      <Button
        type="submit"
        disabled={sending}
        className="font-display font-bold uppercase tracking-label"
      >
        {sending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
            Sending
          </>
        ) : (
          "Send to the Bureau"
        )}
      </Button>
    </form>
  );
}
