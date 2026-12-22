export const SITE = {
  name: "ALOY PROJECTS",
  tagline: "Designing spaces. Creating experiences.",
  statement: "INTERIOR ARCHITECTURE & DESIGN",
  positioning:
    "We create thoughtful environments where architecture, material and everyday living come together.",
  url: "https://www.aloyprojects.com",
  instagram: "https://www.instagram.com/aloyprojects/",
  instagramHandle: "@aloyprojects",
  whatsappNumber: "2348113098951",
  whatsappMessage:
    "Hello ALOY PROJECTS, I discovered your website and I'm interested in discussing an interior design project. I'd love to know more about your services.",
  get whatsappUrl() {
    return `https://wa.me/${this.whatsappNumber}?text=${encodeURIComponent(
      this.whatsappMessage
    )}`;
  },
  emailPlaceholder: "Email address — pending studio confirmation",
  locationPlaceholder: "Studio location — pending confirmation",
} as const;

export const NAV_LINKS = [
  { label: "Home", href: "/#home" },
  { label: "About Us", href: "/#about" },
  { label: "Projects", href: "/#projects" },
  { label: "Founder", href: "/#founder" },
  { label: "Services", href: "/#services" },
  { label: "Contact", href: "/#contact" },
] as const;

export interface ServiceItem {
  number: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  detailNote: string;
}

export const SERVICES: ServiceItem[] = [
  {
    number: "01",
    title: "Interior Design",
    description:
      "Developing considered interior environments that unite proportion, material character, and everyday functionality.",
    image: "/images/hero-living.jpg",
    imageAlt:
      "Contemporary architectural living space with natural light and sculptural furniture",
    detailNote: "Concept · Materiality · Furniture · Styling",
  },
  {
    number: "02",
    title: "Architecture and Interiors",
    description:
      "Integrating interior architecture, millwork, lighting, and surface detailing into a cohesive spatial whole.",
    image: "/images/project-atrium.jpg",
    imageAlt:
      "Architectural kitchen and dining volume with stone monolith island and fluted joinery",
    detailNote: "Interior Architecture · Joinery · Lighting · Elevations",
  },
  {
    number: "03",
    title: "Space Planning",
    description:
      "Resolving circulation, sightlines, and spatial proportions to maximise clarity, comfort, and usability.",
    image: "/images/studio-threshold.jpg",
    imageAlt:
      "Sculptural interior threshold with arched doorway and diagonal natural light",
    detailNote: "Spatial Flow · Zoning · Proportion · Ergonomics",
  },
  {
    number: "04",
    title: "Renovation",
    description:
      "Transforming existing residential and commercial spaces through refined architectural intervention and execution.",
    image: "/images/project-hospitality.jpg",
    imageAlt:
      "Renovated interior lounge with curved plaster walls and limestone fireplace",
    detailNote: "Reconfiguration · Finishes · Detailing · Realisation",
  },
];

export interface ProcessStage {
  number: string;
  title: string;
  description: string;
}

export const PROCESS_STAGES: ProcessStage[] = [
  {
    number: "01",
    title: "Discover",
    description:
      "Understanding your brief, lifestyle, spatial constraints, and the architectural potential of the site.",
  },
  {
    number: "02",
    title: "Concept",
    description:
      "Establishing the spatial narrative, floor plan strategy, architectural references, and tactile material palette.",
  },
  {
    number: "03",
    title: "Develop",
    description:
      "Resolving joinery details, lighting layouts, furniture selections, and technical documentation with precision.",
  },
  {
    number: "04",
    title: "Deliver",
    description:
      "Overseeing execution, installation, and final styling to bring the completed space into quiet harmony.",
  },
];

export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  roleOrProject?: string;
}

export const TRANSFORMATION_CHAPTERS = [
  {
    index: "01",
    label: "SPACE & LIGHT",
    headline: "Architecture shaped by daylight.",
    description:
      "Every room begins with clarity — calibrating sightlines, volume, and the movement of natural light across quiet surfaces.",
    image: "/images/hero-living.jpg",
    alt: "Double-height living room bathed in natural architectural daylight",
  },
  {
    index: "02",
    label: "MATERIAL PRECISION",
    headline: "Surfaces composed with restraint.",
    description:
      "Natural stone, timber joinery, raw linen, and matte plaster are resolved with crisp architectural transitions.",
    image: "/images/project-atrium.jpg",
    alt: "Architectural kitchen and dining room in honed stone and walnut",
  },
  {
    index: "03",
    label: "EVERYDAY LIVING",
    headline: "Spaces built to endure.",
    description:
      "Beyond visual impact, an interior is defined by how calmly it functions and how naturally it becomes part of daily life.",
    image: "/images/project-hospitality.jpg",
    alt: "Intimate architectural lounge with curved plaster walls and limestone hearth",
  },
] as const;

export const SOCIAL_GALLERY = [
  {
    id: "social-1",
    image: "/images/studio-threshold.jpg",
    alt: "Arched plaster gallery threshold in afternoon daylight",
    label: "Threshold & Light",
  },
  {
    id: "social-2",
    image: "/images/material-stone.jpg",
    alt: "Honed travertine and lime plaster architectural joint",
    label: "Stone & Reveal",
  },
  {
    id: "social-3",
    image: "/images/project-sanctuary.jpg",
    alt: "Minimalist bedroom suite framed by a curved archway",
    label: "Quiet Sanctuary",
  },
  {
    id: "social-4",
    image: "/images/material-lighting.jpg",
    alt: "Alabaster wall sconce washing textured plaster",
    label: "Architectural Light",
  },
] as const;
