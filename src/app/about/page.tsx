import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Compass, Lightbulb, ShieldCheck } from "lucide-react";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "About Us" };

export default function AboutPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container"><span className="eyebrow">About SASTRAVA</span><h1>Building useful things, together.</h1><p>SASTRAVA connects learning, digital marketing, software development, and content & media through a thoughtful, collaborative approach.</p></div>
      </section>
      <section className="section">
        <div className="container intro-grid">
          <div><span className="eyebrow">Our introduction</span><h2>A new company with a clear purpose.</h2></div>
          <div className="intro-copy"><p>SASTRAVA is a newly formed company creating a practical home for services that help people learn, organizations communicate, and teams build digital solutions.</p><p>We are shaping our work around clear goals, open collaboration, and dependable delivery. Each engagement starts with understanding what matters to the people we serve.</p></div>
        </div>
      </section>
      <section className="section section-soft">
        <div className="container about-cards">
          <article className="content-panel"><span className="icon-tile"><Compass size={23} /></span><h3>Our Vision</h3><p>To make learning, technology, and creative capability more accessible through useful, human-centered work.</p></article>
          <article className="content-panel"><span className="icon-tile"><Lightbulb size={23} /></span><h3>Our Mission</h3><p>To understand each challenge, bring the right disciplines together, and deliver solutions with care and clarity.</p></article>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <div className="section-heading"><span className="eyebrow">How we work</span><h2>Thoughtful by design.</h2></div>
          <div className="why-grid">
            <article className="why-card"><span className="why-number">01</span><h3>Start with context</h3><p>Understand the audience and desired outcome before defining the work.</p></article>
            <article className="why-card"><span className="why-number">02</span><h3>Keep it collaborative</h3><p>Make decisions visible and keep communication open through the engagement.</p></article>
            <article className="why-card"><span className="why-number">03</span><h3>Focus on usefulness</h3><p>Prioritize solutions that serve a real need and can be improved over time.</p></article>
          </div>
          <div className="button-row" style={{ justifyContent: "center", marginTop: 36 }}><Link className="button button-primary" href="/services">Explore our services <ArrowRight size={16} /></Link></div>
          <p className="auth-note" style={{ textAlign: "center" }}><ShieldCheck size={15} style={{ verticalAlign: "text-bottom" }} /> Team, achievement, and testimonial details will be added only when verified information is available.</p>
        </div>
      </section>
    </>
  );
}
