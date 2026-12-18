"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, CircleUserRound } from "lucide-react";
import { ServiceInterestAction } from "@/components/service-interest-action";
import { ServiceCard } from "@/components/service-card";
import type { Service } from "@prisma/client";

type DashboardPayload = {
  profile: { fullName: string; phone: string | null; organization: string | null; designation: string | null; location: string | null };
  services: Service[];
  interests: Array<{ id: string; createdAt: string; serviceId: string; serviceNameSnapshot: string; categorySnapshot: string; status: string; service: { slug: string; name: string; summary: string; category: string } }>;
  enquiries: Array<{ id: string; createdAt: string; serviceOfInterest: string | null; description: string; status: string }>;
};

const shortcuts = [
  { href: "/dashboard", label: "Overview" },
  { href: "/account", label: "Account settings" },
];

export function ClientDashboard() {
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/client/dashboard").then(async (response) => {
      const result = await response.json() as DashboardPayload & { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Dashboard could not be loaded.");
      setData(result);
    }).catch((exception: unknown) => setError(exception instanceof Error ? exception.message : "Dashboard could not be loaded."));
  }, []);

  if (error) return <section className="dashboard-shell"><div className="container"><div className="notice notice-error" role="alert">{error}</div><Link className="button button-outline" href="/login">Sign in again</Link></div></section>;
  if (!data) return <section className="dashboard-shell"><div className="container"><div className="empty-state" aria-live="polite">Loading your dashboard…</div></div></section>;

  const selectedIds = new Set(data.interests.map((interest) => interest.serviceId));
  return (
    <section className="dashboard-shell">
      <div className="container">
        <div className="dashboard-header">
          <div><span className="eyebrow">Client dashboard</span><h1>Welcome, {data.profile.fullName}.</h1><p>Explore services, keep track of your interests, and manage your profile.</p></div>
          <Link className="button button-outline" href="/account"><CircleUserRound size={17} /> Account settings</Link>
        </div>
        <nav className="dashboard-nav" aria-label="Client dashboard navigation">{shortcuts.map((item) => <Link key={item.href} href={item.href}>{item.label}</Link>)}</nav>
        <div className="stat-grid">
          <div className="stat-card"><span>Selected services</span><strong>{data.interests.length}</strong></div>
          <div className="stat-card"><span>My enquiries</span><strong>{data.enquiries.length}</strong></div>
          <div className="stat-card"><span>Available services</span><strong>{data.services.length}</strong></div>
          <div className="stat-card"><span>Organization</span><strong style={{ fontSize: "1.1rem" }}>{data.profile.organization || "Not set"}</strong></div>
        </div>
        <div className="dashboard-panel" style={{ marginBottom: 22 }}>
          <h2>Explore SASTRAVA services</h2>
          <div className="service-grid">{data.services.map((service) => (
            <div key={service.id}>
              <ServiceCard service={service} compact />
              {selectedIds.has(service.id) ? <p className="notice notice-success" style={{ marginTop: 10 }}>Interest already shared · {data.interests.find((item) => item.serviceId === service.id)?.status}</p> : <ServiceInterestAction serviceId={service.id} serviceName={service.name} />}
            </div>
          ))}</div>
          {!data.services.length && <div className="empty-state">No services are available right now.</div>}
        </div>
        <div className="dashboard-grid">
          <section className="dashboard-panel"><h2>My selected services</h2>
            {!data.interests.length ? <div className="empty-state">Your service interests will appear here when you choose one.</div> : <div className="data-list">{data.interests.map((item) => <div className="data-row" key={item.id}><div><strong><Link href={`/services/${item.service.slug}`}>{item.serviceNameSnapshot}</Link></strong><p>{new Date(item.createdAt).toLocaleDateString()} · {item.categorySnapshot}</p></div><span className="status-pill">{item.status}</span></div>)}</div>}
          </section>
          <section className="dashboard-panel"><h2>My enquiries</h2>
            {!data.enquiries.length ? <div className="empty-state">Your submitted enquiries will appear here.</div> : <div className="data-list">{data.enquiries.map((item) => <div className="data-row" key={item.id}><div><strong>{item.serviceOfInterest || "General enquiry"}</strong><p>{new Date(item.createdAt).toLocaleDateString()}</p></div><span className="status-pill">{item.status}</span></div>)}</div>}
            <Link className="card-link" href="/contact" style={{ marginTop: 14 }}>Send an enquiry <ArrowRight size={16} /></Link>
          </section>
        </div>
      </div>
    </section>
  );
}
