export const HOME_SCENES = [
  {
    id: "brand",
    label: "SASTRAVA",
    title: "SASTRAVA",
    image: "/home/05-sastrava-logo.png",
    alt: "SASTRAVA open-book and tree emblem.",
  },
  {
    id: "cycle",
    label: "New Creation",
    title: "NEW CREATION.",
    image: "/home/04-new-creation-cycle.png",
    alt: "A circular flow between Consultant, Incubator and Innovator.",
  },
  {
    id: "roles",
    label: "Together",
    title: "WE BUILD. WE INNOVATE. WE GROW TOGETHER.",
    image: "/home/03-consultant-innovator-incubator.png",
    alt: "Three connected roles around Your Success.",
  },
  {
    id: "services",
    label: "Services",
    title: "OUR SERVICES",
    image: "/home/02-our-services.png",
    alt: "Three service cards above a Content and Media strip.",
  },
  {
    id: "transform",
    label: "Transform",
    title: "TRANSFORM",
    image: "/home/01-transform.png",
    alt: "Orbit diagram: Learn, Create, Build and Market around Transform.",
  },
] as const;

export const TRANSFORM_NODES = [
  { id: "learn", label: "LEARN", detail: "Digital learning and training.", target: "digital-learning", color: "teal" },
  { id: "create", label: "CREATE", detail: "Content and media production.", target: "content-media", color: "blue" },
  { id: "build", label: "BUILD", detail: "Software development.", target: "software-development", color: "blue" },
  { id: "market", label: "MARKET", detail: "Digital marketing.", target: "digital-marketing", color: "green" },
] as const;

export const SERVICE_CARDS = [
  {
    id: "digital-learning",
    number: "01",
    title: "DIGITAL LEARNING",
    color: "teal",
    icon: "graduation-cap",
    items: ["Online Training", "Corporate Training", "Skill Development", "Certification Programs"],
    href: "/services/edtech",
  },
  {
    id: "software-development",
    number: "02",
    title: "SOFTWARE DEVELOPMENT",
    color: "blue",
    icon: "code",
    items: ["Custom Software", "Web Applications", "Mobile Apps", "AI & Cyber Security"],
    href: "/services/software-development",
  },
  {
    id: "digital-marketing",
    number: "03",
    title: "DIGITAL MARKETING",
    color: "green",
    icon: "megaphone",
    items: ["SEO, AEO, GEO", "Social Media Marketing", "Performance Marketing", "Brand Voice - Presence"],
    href: "/services/digital-marketing",
  },
] as const;

export const MEDIA_ITEMS = [
  { label: "Video Production", icon: "video" },
  { label: "Photography", icon: "camera" },
  { label: "Content Creation", icon: "content" },
  { label: "Podcasting", icon: "podcast" },
] as const;

export const ROLE_CARDS = [
  {
    id: "consultant",
    title: "BUSINESS CONSULTANT",
    description: "We analyze. We strategize. We help you make better decisions and achieve sustainable growth.",
    chips: ["Research", "Strategy", "Growth Planning", "Business Optimization"],
    color: "blue",
    banner: "FROM IDEA TO IMPACT",
  },
  {
    id: "innovator",
    title: "INNOVATOR",
    description: "We imagine. We create. We turn ideas into impactful solutions using creativity and technology.",
    chips: ["Ideation", "Product Design", "Tech Development", "Innovation Strategy"],
    color: "orange",
    banner: "WE BUILD FUTURES",
  },
  {
    id: "incubator",
    title: "INCUBATOR",
    description: "We nurture. We support. We scale. We help startups and ideas grow into successful ventures.",
    chips: ["Mentorship", "Resources", "Funding Support", "Scaling Businesses"],
    color: "green",
    banner: "IDEAS GROW HERE",
  },
] as const;

export const CYCLE_NODES = [
  {
    id: "cycle-consultant",
    title: "Business Consultant",
    lead: "Understand. Analyze. Advise.",
    detail: "Clarity | Strategy | Direction",
    color: "blue",
    position: "top",
  },
  {
    id: "cycle-incubator",
    title: "Incubator",
    lead: "Build. Nurture. Scale.",
    detail: "Support | Resources | Growth",
    color: "orange",
    position: "right",
  },
  {
    id: "cycle-innovator",
    title: "Innovator",
    lead: "Imagine. Create. Transform.",
    detail: "Ideas | Technology | Solutions",
    color: "green",
    position: "left",
  },
] as const;

export const CYCLE_FLOWS = [
  { from: "Innovator", to: "Business Consultant", label: "Identify Opportunities" },
  { from: "Business Consultant", to: "Incubator", label: "Build & Implement" },
  { from: "Incubator", to: "Innovator", label: "Turn Ideas into Reality" },
] as const;

export const CYCLE_FOOTER =
  "We don't just advise. We co-create, innovate and incubate for a better tomorrow.";

export const BRAND_TAGLINE = "Applied Knowledge & Transformation";
