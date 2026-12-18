"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import type { Service } from "@prisma/client";
import { parseFaqs, parseStringList } from "@/lib/service-format";

function ActionMessage({ value }: { value: { type: "success" | "error"; text: string } | null }) {
  return value ? <div className={`notice notice-${value.type}`} role="status">{value.text}</div> : null;
}

function jsonForService(form: HTMLFormElement) {
  const values = new FormData(form);
  const list = (name: string) => String(values.get(name) ?? "").split(/\r?\n/).map((part) => part.trim()).filter(Boolean);
  const faqs = String(values.get("faqs") ?? "").split(/\r?\n/).map((line) => {
    const [question, ...answer] = line.split("|");
    return { question: question?.trim() ?? "", answer: answer.join("|").trim() };
  }).filter((faq) => faq.question && faq.answer);
  return {
    name: String(values.get("name") ?? ""),
    category: String(values.get("category") ?? ""),
    slug: String(values.get("slug") ?? ""),
    summary: String(values.get("summary") ?? ""),
    description: String(values.get("description") ?? ""),
    offerings: list("offerings"),
    problems: list("problems"),
    process: list("process"),
    tools: list("tools"),
    faqs,
    icon: String(values.get("icon") ?? "layers"),
    imageUrl: String(values.get("imageUrl") ?? ""),
    published: values.get("published") === "on",
    sortOrder: Number(values.get("sortOrder") ?? 0),
  };
}

type ServiceWithCount = Service & { _count: { interests: number } };

export function ServiceEditor({ services }: { services: ServiceWithCount[] }) {
  const router = useRouter();
  const [selected, setSelected] = useState<Service | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch(selected ? `/api/admin/services/${selected.id}` : "/api/admin/services", {
        method: selected ? "PATCH" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(jsonForService(form)),
      });
      const result = await response.json() as { error?: string; message?: string };
      if (!response.ok) throw new Error(result.error ?? "Service could not be saved.");
      setMessage({ type: "success", text: result.message ?? "Service saved." });
      setSelected(null);
      form.reset();
      router.refresh();
    } catch (error) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Service could not be saved." });
    } finally {
      setBusy(false);
    }
  }

  async function archive(service: Service) {
    if (!window.confirm(`Unpublish ${service.name}? Existing interest records will be preserved.`)) return;
    setMessage(null);
    try {
      const response = await fetch(`/api/admin/services/${service.id}`, { method: "DELETE" });
      const result = await response.json() as { error?: string; message?: string };
      if (!response.ok) throw new Error(result.error ?? "Service could not be unpublished.");
      setMessage({ type: "success", text: result.message ?? "Service unpublished." });
      router.refresh();
    } catch (error) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Service could not be unpublished." });
    }
  }

  const selectedOfferings = selected ? parseStringList(selected.offerings).join("\n") : "";
  const selectedProblems = selected ? parseStringList(selected.problems).join("\n") : "";
  const selectedProcess = selected ? parseStringList(selected.process).join("\n") : "";
  const selectedTools = selected ? parseStringList(selected.tools).join("\n") : "";
  const selectedFaqs = selected ? parseFaqs(selected.faqs).map((faq) => `${faq.question} | ${faq.answer}`).join("\n") : "";

  return (
    <>
      <section className="form-card admin-form-card">
        <h2>{selected ? `Edit ${selected.name}` : "Add a service"}</h2>
        <p>One service card represents a public service category. Unpublishing preserves its history.</p>
        <ActionMessage value={message} />
        <form key={selected?.id ?? "new-service"} onSubmit={submit}>
          <div className="form-grid">
            <div className="field"><label htmlFor="service-name">Name</label><input id="service-name" name="name" defaultValue={selected?.name} required maxLength={100} /></div>
            <div className="field"><label htmlFor="service-category">Category label</label><input id="service-category" name="category" defaultValue={selected?.category} required maxLength={80} /></div>
            <div className="field"><label htmlFor="service-slug">URL slug</label><input id="service-slug" name="slug" defaultValue={selected?.slug} required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" maxLength={100} /></div>
            <div className="field"><label htmlFor="service-icon">Icon key</label><input id="service-icon" name="icon" defaultValue={selected?.icon ?? "layers"} maxLength={40} /></div>
            <div className="field field-full"><label htmlFor="service-summary">Summary</label><input id="service-summary" name="summary" defaultValue={selected?.summary} required minLength={10} maxLength={240} /></div>
            <div className="field field-full"><label htmlFor="service-description">Overview</label><textarea id="service-description" name="description" defaultValue={selected?.description} required minLength={20} maxLength={5000} /></div>
            <div className="field"><label htmlFor="service-offerings">Offerings (one per line)</label><textarea id="service-offerings" name="offerings" defaultValue={selectedOfferings} required /></div>
            <div className="field"><label htmlFor="service-problems">Problems solved (one per line)</label><textarea id="service-problems" name="problems" defaultValue={selectedProblems} required /></div>
            <div className="field"><label htmlFor="service-process">Process steps (one per line)</label><textarea id="service-process" name="process" defaultValue={selectedProcess} required /></div>
            <div className="field"><label htmlFor="service-tools">Tools / technology (one per line)</label><textarea id="service-tools" name="tools" defaultValue={selectedTools} required /></div>
            <div className="field field-full"><label htmlFor="service-faqs">FAQs (`question | answer`, one per line)</label><textarea id="service-faqs" name="faqs" defaultValue={selectedFaqs} /></div>
            <div className="field"><label htmlFor="service-image">Image URL (optional)</label><input id="service-image" name="imageUrl" type="url" defaultValue={selected?.imageUrl ?? ""} placeholder="https://… or /uploads/…" /></div>
            <div className="field"><label htmlFor="service-order">Display order</label><input id="service-order" name="sortOrder" type="number" defaultValue={selected?.sortOrder ?? 0} min="0" max="10000" /></div>
            <label className="consent-row field-full"><input type="checkbox" name="published" defaultChecked={selected?.published ?? true} /><span>Published on the public website</span></label>
            <div className="button-row field-full"><button className="button button-primary" disabled={busy}>{busy ? "Saving…" : selected ? "Save changes" : "Add service"}</button>{selected && <button className="button button-outline" type="button" onClick={() => setSelected(null)}>Cancel edit</button>}</div>
          </div>
        </form>
      </section>
      <div className="table-wrap"><table><thead><tr><th>Service</th><th>Category</th><th>Interest records</th><th>Published</th><th>Actions</th></tr></thead><tbody>
        {services.map((service) => <tr key={service.id}><td><strong>{service.name}</strong><br /><span className="small-label">/{service.slug}</span></td><td>{service.category}</td><td>{service._count.interests}</td><td><span className={`status-pill${service.published ? "" : " status-muted"}`}>{service.published ? "Published" : "Unpublished"}</span></td><td><div className="table-actions"><button className="button button-outline button-small" onClick={() => { setSelected(service); setMessage(null); }}>Edit</button>{service.published && <button className="button button-danger button-small" onClick={() => archive(service)}>Unpublish</button>}</div></td></tr>)}
      </tbody></table></div>
    </>
  );
}

export function LeadUpdateForm({ leadId, status, assignedToId, admins }: { leadId: string; status: string; assignedToId: string | null; admins: Array<{ id: string; name: string }> }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const values = new FormData(formElement);
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/admin/leads/${leadId}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ status: values.get("status"), assignedToId: values.get("assignedToId") || null, notes: values.get("notes") }),
      });
      const result = await response.json() as { error?: string; message?: string };
      if (!response.ok) throw new Error(result.error ?? "Lead update failed.");
      setMessage(result.message ?? "Saved.");
      formElement.reset();
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Lead update failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="form-card" onSubmit={submit}>
      <h2>Update lead and record follow-up</h2>
      <div className="form-grid">
        <div className="field"><label htmlFor={`lead-status-${leadId}`}>Lead status</label><select id={`lead-status-${leadId}`} name="status" defaultValue={status}><option value="NEW">New</option><option value="CONTACTED">Contacted</option><option value="QUALIFIED">Qualified</option><option value="PROPOSAL_SENT">Proposal sent</option><option value="CONVERTED">Converted</option><option value="LOST">Lost</option></select></div>
        <div className="field"><label htmlFor={`lead-assignee-${leadId}`}>Assign to administrator</label><select id={`lead-assignee-${leadId}`} name="assignedToId" defaultValue={assignedToId ?? ""}><option value="">Unassigned</option>{admins.map((admin) => <option key={admin.id} value={admin.id}>{admin.name}</option>)}</select></div>
        <div className="field field-full"><label htmlFor={`lead-note-${leadId}`}>Follow-up note</label><input id={`lead-note-${leadId}`} name="notes" maxLength={2000} placeholder="Optional interaction or next step" /></div>
        <div className="field field-full"><button className="button button-primary" disabled={busy}>{busy ? "Saving…" : "Save update"}</button></div>
      </div>
      {message && <p className="auth-note" role="status">{message}</p>}
    </form>
  );
}

export function NotificationReadButton({ notificationId }: { notificationId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function markRead() {
    setBusy(true);
    try {
      const response = await fetch(`/api/admin/notifications/${notificationId}/read`, { method: "PATCH" });
      if (!response.ok) {
        const result = await response.json() as { error?: string };
        throw new Error(result.error ?? "Notification could not be updated.");
      }
      router.refresh();
    } catch (error) {
      window.alert(error instanceof Error ? error.message : "Notification could not be updated.");
    } finally {
      setBusy(false);
    }
  }
  return <button className="button button-outline button-small" onClick={markRead} disabled={busy}>{busy ? "Saving…" : "Mark read"}</button>;
}

export function SettingsForm({ initial }: { initial: { company_email: string; company_phone: string; company_address: string } }) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());
    try {
      const response = await fetch("/api/admin/settings", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(values) });
      const result = await response.json() as { error?: string; message?: string };
      if (!response.ok) throw new Error(result.error ?? "Settings could not be saved.");
      setMessage(result.message ?? "Saved.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Settings could not be saved.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="form-card" onSubmit={submit}>
      <div className="form-grid">
        <div className="field"><label htmlFor="setting-email">Public company email</label><input id="setting-email" name="company_email" type="email" defaultValue={initial.company_email} maxLength={254} /></div>
        <div className="field"><label htmlFor="setting-phone">Public contact number</label><input id="setting-phone" name="company_phone" defaultValue={initial.company_phone} maxLength={40} /></div>
        <div className="field field-full"><label htmlFor="setting-address">Public address</label><textarea id="setting-address" name="company_address" defaultValue={initial.company_address} maxLength={300} /></div>
        <div className="field field-full"><button className="button button-primary" disabled={busy}>{busy ? "Saving…" : "Save website settings"}</button></div>
      </div>
      {message && <p className="auth-note" role="status">{message}</p>}
    </form>
  );
}

export function ClientStatusButton({ clientId, status }: { clientId: string; status: "ACTIVE" | "SUSPENDED" }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function toggle() {
    const next = status === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
    if (!window.confirm(`${next === "SUSPENDED" ? "Suspend" : "Reactivate"} this client account?`)) return;
    setBusy(true);
    try {
      const response = await fetch(`/api/admin/clients/${clientId}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ status: next }) });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Account status could not be changed.");
      router.refresh();
    } catch (error) {
      window.alert(error instanceof Error ? error.message : "Account status could not be changed.");
    } finally {
      setBusy(false);
    }
  }
  return <button className={`button button-small ${status === "ACTIVE" ? "button-danger" : "button-primary"}`} onClick={toggle} disabled={busy}>{busy ? "Saving…" : status === "ACTIVE" ? "Suspend account" : "Reactivate account"}</button>;
}
