import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy Notice" };

export default function PrivacyPage() {
  return (
    <section className="section">
      <article className="container" style={{ maxWidth: 820 }}>
        <span className="eyebrow">Privacy notice · Version 2026-12</span><h1 style={{ fontSize: "2.8rem" }}>How your information is used.</h1>
        <p>When you create a profile, express interest in a service, or send an enquiry, SASTRAVA uses the information you provide to manage your account and respond to your request.</p>
        <h2 style={{ fontSize: "1.45rem", marginTop: 32 }}>Who can access it?</h2>
        <p>Profile details, service interests, and enquiry information are available to authorized SASTRAVA administrators for follow-up and service management. Other clients cannot access your profile or records.</p>
        <h2 style={{ fontSize: "1.45rem", marginTop: 32 }}>What is collected?</h2>
        <p>Information may include your verified email and basic Google profile details, profile fields you choose to provide, the service you select, the content of enquiries, and timestamps needed to manage your request.</p>
        <h2 style={{ fontSize: "1.45rem", marginTop: 32 }}>Your choices</h2>
        <p>Consent is requested before profile details are shared for account follow-up, before a service interest is recorded, and before an enquiry is submitted. You may contact SASTRAVA to ask about your data. Official contact details will be published when provided.</p>
        <p>This notice describes the application&apos;s current data handling. SASTRAVA should review it for applicable legal obligations and publish its approved privacy contact and retention policy before production use.</p>
      </article>
    </section>
  );
}
