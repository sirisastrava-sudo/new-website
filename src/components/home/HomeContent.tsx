import Image from "next/image";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  BookOpenCheck,
  Camera,
  Check,
  Clapperboard,
  Code2,
  Lightbulb,
  Mail,
  Megaphone,
  Mic2,
  MonitorCog,
  Podcast,
  UsersRound,
} from "lucide-react";
import {
  BRAND_TAGLINE,
  CYCLE_FLOWS,
  CYCLE_FOOTER,
  CYCLE_NODES,
  HOME_SCENES,
  MEDIA_ITEMS,
  ROLE_CARDS,
  SERVICE_CARDS,
  TRANSFORM_NODES,
} from "./content";
import { RoleDetails } from "./overlays/RoleDetails";

function ScenePoster({ index }: { index: number }) {
  const scene = HOME_SCENES[index];
  return (
    <div className="home-scene__poster" aria-hidden="true">
      <Image
        src={scene.image}
        alt=""
        fill
        sizes="(max-width: 760px) 90vw, 56vw"
        priority={index === 0}
      />
    </div>
  );
}

function ServiceIcon({ kind }: { kind: string }) {
  const Icon = kind === "graduation-cap" ? BookOpenCheck : kind === "code" ? MonitorCog : Megaphone;
  return <Icon size={28} strokeWidth={1.7} aria-hidden="true" />;
}

function MediaIcon({ kind }: { kind: string }) {
  const icons = {
    video: Clapperboard,
    camera: Camera,
    content: UsersRound,
    podcast: Podcast,
  };
  const Icon = icons[kind as keyof typeof icons] ?? Mic2;
  return <Icon size={23} strokeWidth={1.7} aria-hidden="true" />;
}

export function HomeContent() {
  return (
    <div className="home-story">
      <section className="home-scene home-scene--brand" id="scene-brand" aria-labelledby="home-title" data-scene="brand">
        <ScenePoster index={0} />
        <div className="container home-scene__inner home-brand">
          <span className="home-brand__emblem" aria-hidden="true"><BookOpenCheck size={68} strokeWidth={1.15} /></span>
          <span className="home-kicker">Applied Knowledge &amp; Transformation</span>
          <h1 id="home-title">SASTRAVA</h1>
          <span className="home-brand__ornament" aria-hidden="true"><span />✦<span /></span>
          <p>{BRAND_TAGLINE}</p>
          <div className="home-brand__actions">
            <Link className="home-button home-button--primary" href="/services">Explore Services <ArrowRight size={17} /></Link>
            <Link className="home-button home-button--outline" href="/contact"><Mail size={16} /> Contact Us</Link>
          </div>
        </div>
      </section>

      <div className="home-transition" aria-hidden="true" />
      <section className="home-scene home-scene--cycle" id="scene-cycle" aria-labelledby="cycle-title" data-scene="cycle">
        <ScenePoster index={1} />
        <div className="container home-scene__inner">
          <header className="home-scene__heading home-scene__heading--center">
            <span className="home-kicker">A continuous creation cycle</span>
            <h2 id="cycle-title">The New Creation Cycle</h2>
          </header>
          <div className="home-cycle">
            <div className="home-cycle__center">
              <span className="home-cycle__emblem" aria-hidden="true"><BookOpenCheck size={42} /></span>
              <strong>NEW CREATION.</strong>
              <span>Impact · Value · Growth</span>
            </div>
            {CYCLE_NODES.map((node) => (
              <details className={`home-cycle-node home-cycle-node--${node.position} home-cycle-node--${node.color}`} key={node.id}>
                <summary>
                  <span className="home-cycle-node__title">{node.title}</span>
                  <span>{node.lead}</span>
                  <small>{node.detail}</small>
                </summary>
                <p>{node.detail}</p>
              </details>
            ))}
            <div className="home-cycle__flows" aria-label="Cycle flow">
              {CYCLE_FLOWS.map((flow) => (
                <span className="home-cycle__flow" key={flow.label}>{flow.label}</span>
              ))}
            </div>
          </div>
          <p className="home-cycle__footer"><Lightbulb size={18} aria-hidden="true" />{CYCLE_FOOTER}</p>
        </div>
      </section>

      <div className="home-transition" aria-hidden="true" />
      <section className="home-scene home-scene--roles" id="scene-roles" aria-labelledby="roles-title" data-scene="roles">
        <ScenePoster index={2} />
        <div className="container home-scene__inner">
          <header className="home-scene__heading home-scene__heading--center">
            <span className="home-kicker">A connected way forward</span>
            <h2 id="roles-title"><span>WE DON&apos;T JUST ADVISE.</span><br />WE BUILD. WE INNOVATE.<br />WE GROW TOGETHER.</h2>
          </header>
          <div className="home-role-grid">
            {ROLE_CARDS.map((role) => (
              <RoleDetails
                key={role.id}
                role={role}
              />
            ))}
          </div>
          <div className="home-success-ring" aria-label="YOUR SUCCESS">
            <span className="home-success-ring__mark" aria-hidden="true">⌃</span>
            <strong>YOUR SUCCESS</strong>
          </div>
        </div>
      </section>

      <div className="home-transition" aria-hidden="true" />
      <section className="home-scene home-scene--services" id="scene-services" aria-labelledby="services-title" data-scene="services">
        <ScenePoster index={3} />
        <div className="container home-scene__inner">
          <header className="home-scene__heading home-scene__heading--center">
            <span className="home-kicker">01 — 03</span>
            <h2 id="services-title"><span>OUR</span> <em>SERVICES</em></h2>
          </header>
          <div className="home-service-grid">
            {SERVICE_CARDS.map((service) => (
              <Link
                className={`home-service-card home-service-card--${service.color}`}
                href={service.href}
                id={service.id}
                key={service.id}
                aria-label={`Explore ${service.title}`}
              >
                <span className="home-service-card__badge">{service.number}</span>
                <span className="home-service-card__icon"><ServiceIcon kind={service.icon} /></span>
                <h3>{service.title}</h3>
                <ul>
                  {service.items.map((item) => <li key={item}><Check size={16} aria-hidden="true" />{item}</li>)}
                </ul>
                <span className="home-service-card__link">Explore details <ArrowRight size={16} /></span>
              </Link>
            ))}
          </div>
          <div className="home-media-strip" id="content-media">
            <h3>CONTENT &amp; MEDIA</h3>
            <div className="home-media-strip__items">
              {MEDIA_ITEMS.map((item) => (
                <Link
                  className="home-media-item"
                  href="/services/content-media"
                  key={item.label}
                  title={`Explore ${item.label}`}
                >
                  <MediaIcon kind={item.icon} />
                  <span>{item.label}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="home-transition" aria-hidden="true" />
      <section className="home-scene home-scene--transform" id="scene-transform" aria-labelledby="transform-title" data-scene="transform">
        <ScenePoster index={4} />
        <div className="container home-scene__inner home-transform">
          <div className="home-transform__intro">
            <span className="home-kicker"><span /> Applied Knowledge &amp; Transformation</span>
            <h2 id="transform-title">TRANSFORM</h2>
          </div>
          <nav className="transform-nodes" aria-label="Explore a transformation area">
            {TRANSFORM_NODES.map((node) => (
              <a className={`transform-node transform-node--${node.color}`} key={node.id} href={`#${node.target}`} title={node.detail}>
                <span className="transform-node__icon" aria-hidden="true">
                  {node.id === "learn" && <BookOpenCheck size={23} />}
                  {node.id === "create" && <Clapperboard size={23} />}
                  {node.id === "build" && <Code2 size={23} />}
                  {node.id === "market" && <Megaphone size={23} />}
                </span>
                <span className="transform-node__label">{node.label}</span>
                <span className="transform-node__tooltip">{node.detail}</span>
              </a>
            ))}
          </nav>
          <div className="home-transform__note"><ArrowDownRight size={17} /> Scroll to explore</div>
        </div>
      </section>
    </div>
  );
}
