import type { Metadata } from "next";
import Link from "next/link";
import { AuthActions } from "@/components/auth-actions";

export const metadata: Metadata = { title: "Login" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const googleConfigured = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
  const testAuthEnabled = process.env.ENABLE_TEST_AUTH === "true" && process.env.NODE_ENV !== "production" && Boolean(process.env.TEST_AUTH_SECRET);
  return (
    <section className="centered-page">
      <div className="auth-card">
        <span className="eyebrow">Sign in</span><h1>Good to see you again.</h1>
        <p>Continue with the Google account linked to your SASTRAVA profile.</p>
        <AuthActions mode="login" googleConfigured={googleConfigured} testAuthEnabled={testAuthEnabled} initialError={error ? "Sign-in was cancelled or could not be completed. Please try again." : ""} />
        <p className="auth-note">New to SASTRAVA? <Link className="card-link" href="/signup">Create an account</Link></p>
      </div>
    </section>
  );
}
