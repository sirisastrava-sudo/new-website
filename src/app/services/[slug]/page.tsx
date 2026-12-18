import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, CircleHelp } from "lucide-react";
import { parseFaqs, parseStringList } from "@/lib/service-format";
import { ServiceInterestAction } from "@/components/service-interest-action";
import { getPublicService } from "@/lib/public-page-content";
import { getPublicPageSession } from "@/lib/public-page-session";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const { service } = await getPublicService(slug);
  return { title: service?.name ?? "Service", description: service?.summary };
}

export default async function ServiceDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { service, previewMode } = await getPublicService(slug);
  if (!service) notFound();

  const session = await getPublicPageSession();
  const canExpressInterest = Boolean(session?.user?.id && session.user.role === "CLIENT" && session.user.profileCompleted);
  const offerings = parseStringList(service.offerings);
  const problems = parseStringList(service.problems);
  const steps = parseStringList(service.process);
  const tools = parseStringList(service.tools);
  const faqs = parseFaqs(service.faqs);

  return (
    <>
      <section className="page-hero">
        <div className="container"><Link className="card-link" href="/services"><ArrowLeft size={16} /> All services</Link><span className="eyebrow" style={{ display: "flex", marginTop: 20 }}>{service.category}</span><h1>{service.name}</h1><p>{service.summary}</p></div>
      </section>
      <section className="section">
        <div className="container service-detail-grid">
          <div>
            <span className="eyebrow">Service overview</span><h2>{service.name}, shaped around your goals.</h2><p>{service.description}</p>
            <div className="detail-panel" style={{ marginTop: 28 }}><h3>Services offered</h3><ul className="detail-list">{offerings.map((item) => <li key={item}><Check size={17} />{item}</li>)}</ul></div>
            <div className="detail-panel" style={{ marginTop: 18 }}><h3>Problems we help address</h3><ul className="detail-list">{problems.map((item) => <li key={item}><Check size={17} />{item}</li>)}</ul></div>
          </div>
          <aside>
            <div className="detail-panel"><h3>Our approach</h3><div className="process-list">{steps.map((step, index) => <div className="process-item" key={step}><span className="process-number">{index + 1}</span><span>{step}</span></div>)}</div><h3 style={{ marginTop: 28 }}>Relevant tools and technologies</h3><ul className="detail-list">{tools.map((tool) => <li key={tool}><Check size={17} />{tool}</li>)}</ul></div>
            <div className="detail-panel" style={{ marginTop: 18 }}>
              <h3>Enquire about this service</h3>
              <p>Tell us what you are looking for and the SASTRAVA team can follow up.</p>
              {previewMode ? <p className="notice notice-preview">Interest tracking is inactive in this preview. Configure the database to submit a real service interest.</p> : canExpressInterest ? <ServiceInterestAction serviceId={service.id} serviceName={service.name} /> : session?.user?.role === "ADMIN" ? <p className="notice notice-error">Service interests are available from Client accounts.</p> : (
                <Link className="button button-primary" href={session?.user?.id ? `/profile/setup?service=${encodeURIComponent(service.slug)}` : `/signup?service=${encodeURIComponent(service.slug)}`}>Express interest <ArrowRight size={16} /></Link>
              )}
              <Link className="card-link" href={`/contact?service=${encodeURIComponent(service.name)}`} style={{ marginTop: 14 }}>Send a general enquiry <ArrowRight size={16} /></Link>
            </div>
          </aside>
        </div>
      </section>
      {faqs.length > 0 && <section className="section section-soft"><div className="container"><div className="section-heading"><span className="eyebrow"><CircleHelp size={15} /> FAQs</span><h2>Common questions.</h2></div><div className="faq-list">{faqs.map((faq) => <article className="faq-item" key={faq.question}><h3>{faq.question}</h3><p>{faq.answer}</p></article>)}</div></div></section>}
    </>
  );
}
