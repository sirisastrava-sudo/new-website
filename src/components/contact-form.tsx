"use client";

import { FormEvent, useState } from "react";

type ContactService = { id: string; name: string; slug: string };

export function ContactForm({ services, initialService = "", previewMode = false }: { services: ContactService[]; initialService?: string; previewMode?: boolean }) {
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    setSubmitting(true);
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const payload = { ...Object.fromEntries(form.entries()), consent: form.get("consent") === "on" };
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json() as { message?: string; error?: string; enquiryId?: string };
      if (!response.ok) throw new Error(result.error ?? "Your enquiry could not be submitted.");
      formElement.reset();
      setMessage({ type: "success", text: `${result.message} Reference: ${result.enquiryId}` });
    } catch (error) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Your enquiry could not be submitted." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="form-card" onSubmit={submit}>
      <h2 style={{ fontSize: "1.5rem" }}>Send an enquiry</h2>
      {previewMode && <div className="notice notice-preview" role="status">Preview only: this form is inactive, and anything entered here will not be sent or stored.</div>}
      {message && <div className={`notice notice-${message.type}`} role="status">{message.text}</div>}
      <fieldset className="form-grid contact-fieldset" disabled={previewMode}>
        <div className="field"><label htmlFor="contact-name">Full name</label><input id="contact-name" name="name" autoComplete="name" required minLength={2} maxLength={100} /></div>
        <div className="field"><label htmlFor="contact-email">Email address</label><input id="contact-email" name="email" type="email" autoComplete="email" required maxLength={254} /></div>
        <div className="field"><label htmlFor="contact-phone">Mobile number <span className="muted">(optional)</span></label><input id="contact-phone" name="phone" type="tel" autoComplete="tel" maxLength={30} /></div>
        <div className="field"><label htmlFor="contact-organization">Company / institution <span className="muted">(optional)</span></label><input id="contact-organization" name="organization" autoComplete="organization" maxLength={120} /></div>
        <div className="field field-full"><label htmlFor="contact-service">Service of interest</label>
          <select id="contact-service" name="serviceOfInterest" defaultValue={initialService}>
            <option value="">General enquiry</option>
            {services.map((service) => <option key={service.id} value={service.name}>{service.name}</option>)}
          </select>
        </div>
        <div className="field field-full"><label htmlFor="contact-description">How can we help?</label><textarea id="contact-description" name="description" required minLength={10} maxLength={5000} /></div>
        <div className="field field-full"><label htmlFor="contact-preference">Preferred contact method</label><select id="contact-preference" name="preferredContact"><option value="email">Email</option><option value="phone">Phone</option></select></div>
        <label className="consent-row field-full"><input type="checkbox" name="consent" required /><span>I agree that SASTRAVA may use the details I provide to respond to this enquiry. This information will be shared with authorized administrators for follow-up. See our <a className="card-link" href="/privacy">privacy notice</a>.</span></label>
        <div className="field field-full"><button className="button button-primary" disabled={submitting}>{submitting ? "Sending…" : "Submit enquiry"}</button></div>
      </fieldset>
    </form>
  );
}
