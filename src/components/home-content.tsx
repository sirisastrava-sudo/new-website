import Link from "next/link";
import { ArrowDownRight, ArrowRight, BadgeCheck, ChartNoAxesCombined, CodeXml, Clapperboard, GraduationCap } from "lucide-react";
import { ServiceCard } from "@/components/service-card";
import { getPublicServiceList } from "@/lib/public-page-content";

export async function HomeContent() {
  const { services } = await getPublicServiceList();
  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="eyebrow">Learning · Technology · Growth · Creativity</span>
            <h1>Ideas into impact.<br /><span>Built together.</span></h1>
            <p>SASTRAVA brings learning, digital growth, software, and creative services together to help turn your next idea into a practical plan.</p>
            <div className="button-row">
              <Link className="button button-primary" href="/services">Explore Our Services <ArrowRight size={17} /></Link>
              <Link className="button button-outline" href="/contact">Contact Us</Link>
            </div>
            <div className="hero-note"><BadgeCheck size={17} /> A thoughtful partner for your next step.</div>
          </div>
          <div className="hero-art" aria-label="Illustration representing connected services" role="img">
            <div className="art-orbit">
              <div className="art-core"><span>S</span></div>
              <div className="orbit-card orbit-card-one"><GraduationCap size={18} /> Learning</div>
              <div className="orbit-card orbit-card-two"><ChartNoAxesCombined size={18} /> Digital growth</div>
              <div className="orbit-card orbit-card-three"><CodeXml size={18} /> Technology</div>
              <div className="orbit-card orbit-card-four"><Clapperboard size={18} /> Creative media</div>
            </div>
          </div>
        </div>
        <div className="container hero-note"><ArrowDownRight size={17} /> Explore what we can create together.</div>
      </section>

      <section className="section">
        <div className="container intro-grid">
          <div><span className="eyebrow">A connected approach</span><h2>One team for a changing digital world.</h2></div>
          <div className="intro-copy">
            <p>SASTRAVA is building a focused service platform across education, marketing, software, and media. We start by understanding the people and outcomes behind each request.</p>
            <p>From a training initiative to a digital product, our work begins with a clear conversation and a practical scope.</p>
            <Link className="card-link" href="/about">Get to know SASTRAVA <ArrowRight size={16} /></Link>
          </div>
        </div>
      </section>

      <section className="section section-soft">
        <div className="container">
          <div className="section-heading"><span className="eyebrow">Our services</span><h2>Four ways to move forward.</h2><p>Explore the areas where SASTRAVA can help you plan, build, and grow.</p></div>
          <div className="service-grid">{services.map((service) => <ServiceCard key={service.id} service={service} />)}</div>
          {!services.length && <div className="empty-state">Services are being prepared. Please check back soon.</div>}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-heading"><span className="eyebrow">Why SASTRAVA</span><h2>Clarity at every step.</h2><p>Good work starts with a shared understanding and grows through thoughtful collaboration.</p></div>
          <div className="why-grid">
            <article className="why-card"><span className="why-number">01 / Understand</span><h3>Listen before building</h3><p>We begin with your goals, audience, and constraints to shape a clear direction.</p></article>
            <article className="why-card"><span className="why-number">02 / Connect</span><h3>Bring disciplines together</h3><p>Learning, digital, software, and creative work can be planned as one connected experience.</p></article>
            <article className="why-card"><span className="why-number">03 / Deliver</span><h3>Make progress visible</h3><p>Agree on a practical scope, communicate clearly, and keep the work moving with you.</p></article>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="cta-band">
            <div><span className="eyebrow" style={{ color: "#b9e3d8" }}>Let&apos;s work together</span><h2>Have a challenge in mind?</h2><p>Tell us what you are working toward. We will start with a conversation.</p></div>
            <Link className="button button-light" href="/contact">Start a conversation <ArrowRight size={17} /></Link>
          </div>
        </div>
      </section>
    </>
  );
}
