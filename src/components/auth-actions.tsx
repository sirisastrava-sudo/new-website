"use client";

import { FormEvent, useState } from "react";
import { signIn } from "next-auth/react";
import { Chrome } from "lucide-react";

export function AuthActions({ mode, googleConfigured, testAuthEnabled, callbackUrl = "/dashboard", initialError = "" }: { mode: "signup" | "login"; googleConfigured: boolean; testAuthEnabled: boolean; callbackUrl?: string; initialError?: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(initialError);

  async function googleLogin() {
    setBusy(true);
    setError("");
    try {
      const result = await signIn("google", { callbackUrl, redirect: false });
      if (result?.url) window.location.assign(result.url);
      else if (result?.error) setError("Google sign-in could not be completed. Check the OAuth configuration and try again.");
      else setError("Google sign-in is not configured for this application.");
    } catch {
      setError("Google sign-in could not be completed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function fixtureLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const values = new FormData(event.currentTarget);
    try {
      const result = await signIn("development-fixture", {
        email: String(values.get("email")),
        secret: String(values.get("secret")),
        callbackUrl,
        redirect: false,
      });
      if (result?.url) window.location.assign(result.url);
      else setError("The development fixture could not sign in. Check the seeded email and local fixture secret.");
    } catch {
      setError("The development fixture could not sign in.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {error && <div className="notice notice-error" role="alert">{error}</div>}
      {googleConfigured ? (
        <button className="button button-dark" onClick={googleLogin} disabled={busy}><Chrome size={18} /> {busy ? "Connecting…" : "Continue with Google"}</button>
      ) : (
        <div className="warning-box">Google sign-in is unavailable until `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are configured. No credentials are embedded in this app.</div>
      )}
      {testAuthEnabled && (
        <form className="dev-signin" onSubmit={fixtureLogin}>
          <strong>Local development fixture</strong>
          <p className="small-label">Available only outside production when explicitly enabled.</p>
          <div className="field"><label htmlFor={`${mode}-test-email`}>Seeded test account email</label><input id={`${mode}-test-email`} type="email" name="email" placeholder="client@example.invalid" autoComplete="username" required /></div>
          <div className="field" style={{ marginTop: 12 }}><label htmlFor={`${mode}-test-secret`}>Fixture secret</label><input id={`${mode}-test-secret`} type="password" name="secret" autoComplete="current-password" required /></div>
          <button className="button button-outline" disabled={busy}>Use local fixture</button>
        </form>
      )}
    </>
  );
}
