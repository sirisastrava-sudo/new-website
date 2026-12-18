import Link from "next/link";
import { ArrowUpRight, ChartNoAxesCombined, Clapperboard, CodeXml, GraduationCap, Layers } from "lucide-react";
import { parseStringList } from "@/lib/service-format";
import type { PublicServiceContent } from "@/lib/public-page-content";

const iconMap = {
  "graduation-cap": GraduationCap,
  "chart-no-axes-combined": ChartNoAxesCombined,
  "code-xml": CodeXml,
  clapperboard: Clapperboard,
  layers: Layers,
};

export function ServiceCard({ service, compact = false }: { service: PublicServiceContent; compact?: boolean }) {
  const Icon = iconMap[service.icon as keyof typeof iconMap] ?? Layers;
  const offerings = parseStringList(service.offerings);
  return (
    <article className={`service-card${compact ? " service-card-compact" : ""}`}>
      <div className="service-card-top">
        {service.imageUrl ? (
          // Avoid server-side image proxying for administrator-managed URLs.
          // eslint-disable-next-line @next/next/no-img-element
          <img className="service-image" src={service.imageUrl} alt={`${service.name} service`} />
        ) : <span className="icon-tile"><Icon size={22} strokeWidth={1.7} aria-hidden="true" /></span>}
        <span className="eyebrow">{service.category}</span>
      </div>
      <h3>{service.name}</h3>
      <p>{service.summary}</p>
      {!compact && (
        <ul className="offering-preview">
          {offerings.slice(0, 3).map((offering) => <li key={offering}>{offering}</li>)}
        </ul>
      )}
      <Link className="card-link" href={`/services/${service.slug}`}>
        Explore details <ArrowUpRight size={16} aria-hidden="true" />
      </Link>
    </article>
  );
}
