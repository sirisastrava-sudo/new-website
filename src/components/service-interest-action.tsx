"use client";

import { FormEvent, useState } from "react";

export function ServiceInterestAction({ serviceId, serviceName }: { serviceId: string; serviceName: string }) {
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!consent || busy) return;
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch("/api/client/service-interests", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ serviceId, consent: true }),
      });
      const result = await response.json() as { message?: string; error?: string };
      if (!response.ok) throw new Error(result.error ?? "Your interest could not be submitted.");
      setMessage({ type: "success", text: "Thanks — SASTRAVA has received your interest." });
      setConsent(false);
    } catch (error) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Your interest could not be submitted." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="service-interest-action" onSubmit={submit}>
      <label className="consent-row"><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} required /><span>I agree to share my profile and interest in {serviceName} with SASTRAVA administrators so they can respond. Only authorized administrators can view this information.</span></label>
      <button className="button button-primary button-small" disabled={busy || !consent} style={{ marginTop: 14 }}>{busy ? "Submitting…" : "Confirm interest"}</button>
      {message && <p className={`notice notice-${message.type}`} role="status" style={{ marginTop: 12 }}>{message.text}</p>}
    </form>
  );
}
