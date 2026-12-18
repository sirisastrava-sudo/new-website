import type { Metadata } from "next";
import { ContactPage } from "@/components/contact-page";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Contact Us" };

export default async function ContactRoute({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
  const { service } = await searchParams;
  return <ContactPage initialService={service?.slice(0, 120) ?? ""} />;
}
