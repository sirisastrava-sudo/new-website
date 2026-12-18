import { Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/contact-form";
import { getContactPageContent } from "@/lib/public-page-content";

export async function ContactPage({ initialService = "" }: { initialService?: string }) {
  const { previewMode, services, settings } = await getContactPageContent();
  const selectedService = services.find((service) => service.name.toLowerCase() === initialService.trim().toLowerCase());
  const email = settings.get("company_email") || process.env.NEXT_PUBLIC_COMPANY_EMAIL;
  const phone = settings.get("company_phone") || process.env.NEXT_PUBLIC_COMPANY_PHONE;
  const address = settings.get("company_address") || process.env.NEXT_PUBLIC_COMPANY_ADDRESS;
  return (
    <>
      <section className="page-hero"><div className="container"><span className="eyebrow">Contact us</span><h1>Tell us what you are working on.</h1><p>Share a little context and the right person can follow up. Contact details shown here are set only when official information is provided.</p></div></section>
      <section className="section"><div className="container contact-grid">
        <div><span className="eyebrow">Get in touch</span><h2>Start with a conversation.</h2><p>{previewMode ? "Browse the enquiry form in preview. Your details will not be collected, sent, or saved." : "Choose a service or send a general enquiry. Your message will be saved securely for an authorized SASTRAVA administrator to review."}</p>
          <div className="contact-list">
            <div className="contact-item"><Mail size={18} /><span>{email ? <a href={`mailto:${email}`}>{email}</a> : "Official email to be provided"}</span></div>
            <div className="contact-item"><Phone size={18} /><span>{phone ? <a href={`tel:${phone}`}>{phone}</a> : "Contact number to be provided"}</span></div>
            <div className="contact-item"><MapPin size={18} /><span>{address || "Address to be provided"}</span></div>
          </div>
        </div>
        <ContactForm services={services} initialService={selectedService?.name ?? ""} previewMode={previewMode} />
      </div></section>
    </>
  );
}
