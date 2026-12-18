import type { Metadata } from "next";
import { AuthActions } from "@/components/auth-actions";

export const metadata: Metadata = { title: "Sign Up" };

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ service?: string; error?: string }> }) {
  const { service, error } = await searchParams;
  const callbackUrl = service && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(service)
    ? `/dashboard?service=${encodeURIComponent(service)}`
    : "/dashboard";
  const googleConfigured = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
  const testAuthEnabled = process.env.ENABLE_TEST_AUTH === "true" && process.env.NODE_ENV !== "production" && Boolean(process.env.TEST_AUTH_SECRET);
  return (
    <section className="centered-page">
      <div className="auth-card">
        <span className="eyebrow">Create your account</span><h1>Welcome to SASTRAVA.</h1>
        <p>Use your verified Google account to create a client profile and explore services.</p>
        <AuthActions mode="signup" googleConfigured={googleConfigured} testAuthEnabled={testAuthEnabled} callbackUrl={callbackUrl} initialError={error ? "Sign-up was cancelled or could not be completed. Please try again." : ""} />
        <p className="auth-note">All public registrations receive the Client role. Administrator access is provisioned separately by a trusted operator.</p>
      </div>
    </section>
  );
}
