import type { Metadata } from "next";
import { ServiceCard } from "@/components/service-card";
import { getPublicServiceList } from "@/lib/public-page-content";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Services" };

export default async function ServicesPage() {
  const { services } = await getPublicServiceList();
  return (
    <>
      <section className="page-hero">
        <div className="container"><span className="eyebrow">What we do</span><h1>Services that work better together.</h1><p>Explore SASTRAVA&apos;s services across learning, digital growth, software, and creative media. Each service page explains what&apos;s included and how to get started.</p></div>
      </section>
      <section className="section">
        <div className="container">
          <div className="service-grid">{services.map((service) => <ServiceCard key={service.id} service={service} />)}</div>
          {!services.length && <div className="empty-state">Services are not available right now.</div>}
        </div>
      </section>
    </>
  );
}
