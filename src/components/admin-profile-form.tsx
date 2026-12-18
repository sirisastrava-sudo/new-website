"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

type AdminProfile = { fullName: string; phone: string | null; organization: string | null; designation: string | null; location: string | null };

export function AdminProfileForm({ email, profile }: { email: string; profile: AdminProfile | null }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const payload = Object.fromEntries(new FormData(event.currentTarget).entries());
    try {
      const response = await fetch("/api/admin/profile", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Profile could not be saved.");
      setMessage("Administrator profile saved.");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Profile could not be saved.");
    } finally {
      setBusy(false);
    }
  }
  return <form className="form-card" onSubmit={submit}><div className="form-grid">
    <div className="field field-full"><label htmlFor="admin-email">Registered email</label><input id="admin-email" value={email} readOnly /></div>
    <div className="field field-full"><label htmlFor="admin-name">Full name</label><input id="admin-name" name="fullName" defaultValue={profile?.fullName ?? ""} required minLength={2} maxLength={100} /></div>
    <div className="field"><label htmlFor="admin-phone">Mobile number</label><input id="admin-phone" name="phone" type="tel" defaultValue={profile?.phone ?? ""} maxLength={30} /></div>
    <div className="field"><label htmlFor="admin-designation">Designation</label><input id="admin-designation" name="designation" defaultValue={profile?.designation ?? ""} maxLength={100} /></div>
    <div className="field"><label htmlFor="admin-organization">Organization</label><input id="admin-organization" name="organization" defaultValue={profile?.organization ?? ""} maxLength={120} /></div>
    <div className="field"><label htmlFor="admin-location">Location</label><input id="admin-location" name="location" defaultValue={profile?.location ?? ""} maxLength={120} /></div>
    <div className="field field-full"><button className="button button-primary" disabled={busy}>{busy ? "Saving…" : "Save profile"}</button></div>
  </div>{message && <p className="auth-note" role="status">{message}</p>}</form>;
}
