import type { Metadata } from "next";
import { HomeContent } from "@/components/home/HomeContent";
import { HomeExperience } from "@/components/home/HomeExperience";

const siteOrigin = process.env.NEXTAUTH_URL ?? "http://localhost:3000";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin),
  title: { absolute: "SASTRAVA | Applied Knowledge & Transformation" },
  description: "SASTRAVA: Applied Knowledge & Transformation. Digital learning, software development, digital marketing and content & media.",
  openGraph: {
    title: "SASTRAVA | Applied Knowledge & Transformation",
    description: "SASTRAVA: Applied Knowledge & Transformation. Digital learning, software development, digital marketing and content & media.",
    images: [{ url: "/home/05-sastrava-logo.png", alt: "SASTRAVA | Applied Knowledge & Transformation" }],
  },
};

export default function HomePage() {
  const organizationData = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "SASTRAVA",
    slogan: "Applied Knowledge & Transformation",
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationData) }} />
      <HomeExperience><HomeContent /></HomeExperience>
    </>
  );
}
