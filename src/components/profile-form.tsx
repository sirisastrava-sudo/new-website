"use client";

import { FormEvent, useState } from "react";
import { useSearchParams } from "next/navigation";

type ProfileData = {
  fullName: string;
  phone: string | null;
  organization: string | null;
  designation: string | null;
  location: string | null;
};

export function ProfileForm({ profile, email, role, initialName = "" }: { profile: ProfileData | null; email: string; role: "ADMIN" | "CLIENT"; initialName?: string }) {
  const search = useSearchParams();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const values = new FormData(event.currentTarget);
    const payload = { ...Object.fromEntries(values.entries()), consent: values.get("consent") === "on" };
    try {
      const response = await fetch(role === "ADMIN" ? "/api/admin/profile" : "/api/client/profile", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json() as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Profile could not be saved.");
      const service = search.get("service");
      window.location.assign(role === "ADMIN" ? "/admin" : `/dashboard${service ? `?service=${encodeURIComponent(service)}` : ""}`);
    } catch (exception) {
      setError(exception instanceof Error ? exception.message : "Profile could not be saved.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="form-card" onSubmit={submit}>
      {error && <div className="notice notice-error" role="alert">{error}</div>}
      <div className="form-grid">
        <div className="field field-full"><label htmlFor="profile-name">Full name</label><input id="profile-name" name="fullName" defaultValue={profile?.fullName ?? initialName} autoComplete="name" minLength={2} maxLength={100} required /></div>
        <div className="field field-full"><label htmlFor="profile-email">Registered email</label><input id="profile-email" value={email} readOnly aria-describedby="profile-email-note" /><span id="profile-email-note" className="small-label">Verified account email; it cannot be changed here.</span></div>
        <div className="field"><label htmlFor="profile-phone">Mobile number</label><input id="profile-phone" name="phone" type="tel" defaultValue={profile?.phone ?? ""} autoComplete="tel" maxLength={30} /></div>
        <div className="field"><label htmlFor="profile-organization">Company / organization</label><input id="profile-organization" name="organization" defaultValue={profile?.organization ?? ""} autoComplete="organization" maxLength={120} /></div>
        <div className="field"><label htmlFor="profile-designation">Designation</label><input id="profile-designation" name="designation" defaultValue={profile?.designation ?? ""} maxLength={100} /></div>
        <div className="field"><label htmlFor="profile-location">Location</label><input id="profile-location" name="location" defaultValue={profile?.location ?? ""} autoComplete="address-level2" maxLength={120} /></div>
        <label className="consent-row field-full"><input type="checkbox" name="consent" required /><span>I consent to SASTRAVA using the profile information I provide to manage my account and respond to service interests or enquiries. Authorized administrators may access it for those purposes.</span></label>
        <div className="field field-full"><button className="button button-primary" disabled={busy}>{busy ? "Saving…" : "Save profile"}</button></div>
      </div>
    </form>
  );
}
