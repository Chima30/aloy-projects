export type ProjectCategory =
  | "Residential Interiors"
  | "Commercial Interiors"
  | "Hospitality"
  | "Contemporary Living"
  | "Architectural Interiors";

export type JournalLayoutVariant =
  | "panorama"
  | "split"
  | "offset"
  | "diptych";

export interface ProjectGalleryItem {
  src: string;
  alt: string;
  caption?: string;
  span?: "wide" | "tall" | "standard";
}

export interface ArchitecturalDetailItem {
  label: string;
  detail: string;
}

export interface ProjectEntry {
  slug: string;
  number: string;
  title: string;
  subtitle: string;
  category: ProjectCategory;
  /** Optional — leave undefined until confirmed client project data is supplied */
  location?: string;
  /** Optional — leave undefined until confirmed client project data is supplied */
  year?: string;
  /** Marks curated demonstration placeholders so they are never misrepresented as completed client commissions */
  isPlaceholder: boolean;
  layoutVariant: JournalLayoutVariant;
  excerpt: string;
  overview: string;
  designConcept: string;
  architecturalDetails: ArchitecturalDetailItem[];
  materialNotes: string[];
  heroImage: string;
  heroAlt: string;
  secondaryImage?: string;
  secondaryAlt?: string;
  gallery: ProjectGalleryItem[];
}

/**
 * Maintainable portfolio registry for ALOY PROJECTS.
 * Replace demonstration entries with confirmed client commissions as photography
 * and project metadata become available — no layout redesign required.
 */
export const PROJECTS: ProjectEntry[] = [
  {
    slug: "quiet-living-pavilion",
    number: "01",
    title: "Quiet Living Pavilion",
    subtitle: "Volume, daylight, and monolithic calm",
    category: "Contemporary Living",
    isPlaceholder: true,
    layoutVariant: "panorama",
    excerpt:
      "An editorial spatial study exploring generous architectural proportion, hand-troweled limewash walls, and the dialogue between honed travertine and natural afternoon light.",
    overview:
      "Conceived as a serene contemporary living environment, this spatial study demonstrates ALOY PROJECTS' approach to proportion, natural materiality, and restrained luxury. Rather than filling a room with visual noise, every piece of furniture and architectural surface is calibrated to let daylight, shadow, and texture define the atmosphere.",
    designConcept:
      "The composition balances monumental calm with intimate comfort: low-profile upholstered seating anchors the room while a monolithic travertine table and sculptural walnut armchair introduce quiet structural tension. Warm bronze accents appear only at architectural thresholds and lighting points.",
    architecturalDetails: [
      {
        label: "Spatial Proportion",
        detail:
          "Double-height wall planes kept deliberately uninterrupted so natural shadow lines become the primary architectural ornament.",
      },
      {
        label: "Daylight Choreography",
        detail:
          "Tall bronze-mullioned glazing filters raking afternoon light across large-format limestone flooring and limewashed plaster.",
      },
      {
        label: "Threshold Detailing",
        detail:
          "Shadow-gap skirtings and hairline brushed bronze reveals resolve material transitions with crisp architectural restraint.",
      },
    ],
    materialNotes: [
      "Hand-troweled ivory limewash plaster",
      "Honed Roman travertine monolith",
      "Warm cream bouclé upholstery",
      "Sculptural dark walnut timber",
      "Aged bronze architectural hardware & lighting",
    ],
    heroImage: "/images/hero-living.jpg",
    heroAlt:
      "Double-height contemporary living room with warm ivory limewash walls, monolithic travertine table, and natural afternoon shadows",
    gallery: [
      {
        src: "/images/hero-living.jpg",
        alt: "Main living pavilion view with travertine table and bouclé sofa",
        caption: "Primary living axis bathed in raking late-afternoon daylight.",
        span: "wide",
      },
      {
        src: "/images/material-stone.jpg",
        alt: "Close-up of honed travertine stone meeting warm lime plaster",
        caption: "Porous travertine transition with recessed brushed bronze reveal.",
        span: "tall",
      },
      {
        src: "/images/material-craft.jpg",
        alt: "Carved oak lounge chair and ivory bouclé texture detail",
        caption: "Tactile seating craft and honed stone side table.",
        span: "standard",
      },
    ],
  },
  {
    slug: "the-arched-sanctuary",
    number: "02",
    title: "The Arched Sanctuary",
    subtitle: "Softened geometry for restorative living",
    category: "Residential Interiors",
    isPlaceholder: true,
    layoutVariant: "split",
    excerpt:
      "A tranquil bedroom study framed by curved ivory plasterwork, smoked oak joinery, and layered unbleached linens that diffuse morning light.",
    overview:
      "Private residential spaces demand an unhurried sensory rhythm. This editorial study illustrates how curved architectural thresholds, muted mineral tones, and tailored natural textiles work together to quiet the eye and elevate everyday rest.",
    designConcept:
      "A gently arched plaster portal softens the transition into the sleeping suite. Floating smoked oak joinery keeps the floor plane uninterrupted, while floor-to-ceiling sheer linen filters daylight into a warm, enveloping glow.",
    architecturalDetails: [
      {
        label: "Portal Geometry",
        detail:
          "Softly radiused plaster archway creates an intimate threshold between circulation gallery and private sleeping quarters.",
      },
      {
        label: "Floating Millwork",
        detail:
          "Cantilevered smoked European oak bedside consoles maintain continuous floor sightlines and visual lightness.",
      },
      {
        label: "Layered Diffusion",
        detail:
          "Full-height sheer linen drapery paired with veined alabaster wall sconces transitions seamlessly from morning light to dusk.",
      },
    ],
    materialNotes: [
      "Curved warm ivory mineral plaster",
      "Smoked European oak floating joinery",
      "Unbleached oatmeal and stone Belgian linen",
      "Hand-thrown raw stoneware lighting",
      "Sheer natural linen drapery",
    ],
    heroImage: "/images/project-sanctuary.jpg",
    heroAlt:
      "Serene minimalist bedroom suite framed by a curved warm ivory plaster archway and sheer linen curtains",
    gallery: [
      {
        src: "/images/project-sanctuary.jpg",
        alt: "Arched plaster bedroom suite with oatmeal linen bed and floating oak bedside",
        caption: "Softly curved plaster threshold framing the morning suite.",
        span: "tall",
      },
      {
        src: "/images/studio-threshold.jpg",
        alt: "Gallery corridor leading into quiet residential suite",
        caption: "Architectural threshold with travertine plinth and stoneware vessel.",
        span: "tall",
      },
      {
        src: "/images/material-lighting.jpg",
        alt: "Translucent alabaster and aged bronze wall sconce on plaster wall",
        caption: "Veined alabaster sconce providing warm evening illumination.",
        span: "wide",
      },
    ],
  },
  {
    slug: "monolithic-dining-atrium",
    number: "03",
    title: "Monolithic Dining Atrium",
    subtitle: "Culinary architecture in travertine and walnut",
    category: "Architectural Interiors",
    isPlaceholder: true,
    layoutVariant: "offset",
    excerpt:
      "Where kitchen architecture becomes sculpture — pairing a monolithic honed stone island with floor-to-ceiling fluted walnut cabinetry.",
    overview:
      "Designed around the ritual of gathering, this architectural interior study treats kitchen and dining spaces as a single sculptural composition. Utility is concealed behind fluted smoked walnut joinery, allowing stone, timber, and daylight to hold center stage.",
    designConcept:
      "Full-height architectural glazing in dark bronze frames anchors the dining volume, while a sculptural plaster pendant hovers lightly over solid oak seating. Every elevation is resolved with crisp shadow gaps and quiet material continuity.",
    architecturalDetails: [
      {
        label: "Monolithic Anchor",
        detail:
          "Mitred honed travertine island sits as a sculptural architectural block aligned along the primary dining sightline.",
      },
      {
        label: "Concealed Joinery",
        detail:
          "Floor-to-ceiling fluted smoked walnut doors conceal appliances and pantry storage behind a continuous vertical timber rhythm.",
      },
      {
        label: "Acoustic & Lighting Balance",
        detail:
          "Matte plaster pendant and soft natural drapery temper acoustics across expansive stone and glazed elevations.",
      },
    ],
    materialNotes: [
      "Monolithic honed travertine island",
      "Floor-to-ceiling fluted smoked walnut millwork",
      "Sculptural matte plaster pendant",
      "Solid brushed oak dining furniture",
      "Dark bronze-framed architectural glazing",
    ],
    heroImage: "/images/project-atrium.jpg",
    heroAlt:
      "Belgian minimalist architectural kitchen and dining room with travertine island and fluted walnut cabinetry",
    gallery: [
      {
        src: "/images/project-atrium.jpg",
        alt: "Architectural kitchen and dining room with monolithic travertine island",
        caption: "Monolithic travertine island aligned with fluted walnut joinery.",
        span: "wide",
      },
      {
        src: "/images/material-wood.jpg",
        alt: "Fluted smoked walnut joinery and aged bronze cabinet hardware",
        caption: "Close-up of fluted timber rhythm and patinated bronze pull.",
        span: "standard",
      },
      {
        src: "/images/material-stone.jpg",
        alt: "Stone and plaster architectural surface study",
        caption: "Honed stone meeting warm limewashed wall planes.",
        span: "standard",
      },
    ],
  },
  {
    slug: "intimate-hospitality-lounge",
    number: "04",
    title: "Intimate Hospitality Lounge",
    subtitle: "Sculpted warmth and atmospheric depth",
    category: "Hospitality",
    isPlaceholder: true,
    layoutVariant: "diptych",
    excerpt:
      "Curved plaster enclosures, sunken taupe linen seating, and recessed cove lighting composed for an unforgettable hospitality arrival.",
    overview:
      "Hospitality interiors live in memory through atmosphere. This editorial study explores how sculpted walls, lowered seating planes, and layered warm illumination invite guests to slow down and inhabit the space with ease.",
    designConcept:
      "A monolithic dark bronze and honed limestone fireplace forms the anchor of the lounge. Curved plaster walls conceal soft architectural cove lighting, while bespoke sunken seating and carved travertine tables create an intimate conversational cadence.",
    architecturalDetails: [
      {
        label: "Sculpted Enclosure",
        detail:
          "Curved mineral plaster partitions soften corners and guide guest arrival into an enveloping conversation pit.",
      },
      {
        label: "Architectural Cove Lighting",
        detail:
          "Indirect warm linear illumination grazes the curved walls, creating depth without visible glare or harsh fixtures.",
      },
      {
        label: "Hearth Composition",
        detail:
          "Monolithic honed limestone and dark patinated bronze fireplace grounds the room's tonal palette.",
      },
    ],
    materialNotes: [
      "Curved textured plaster walls with cove lighting",
      "Honed limestone and dark patinated bronze hearth",
      "Muted taupe and warm sand linen upholstery",
      "Carved solid travertine occasional tables",
      "Recessed warm architectural lighting",
    ],
    heroImage: "/images/project-hospitality.jpg",
    heroAlt:
      "Boutique hospitality lounge with curved plaster walls, sunken taupe linen seating, and honed limestone fireplace",
    secondaryImage: "/images/material-craft.jpg",
    secondaryAlt:
      "Bespoke carved oak and warm ivory bouclé seating detail beside marble table",
    gallery: [
      {
        src: "/images/project-hospitality.jpg",
        alt: "Intimate boutique hospitality lounge with sunken seating and fireplace",
        caption: "Curved plaster enclosure and sunken conversation pit.",
        span: "wide",
      },
      {
        src: "/images/material-craft.jpg",
        alt: "Carved oak and bouclé seating craftsmanship detail",
        caption: "Tactile furniture craft selected for enduring hospitality use.",
        span: "standard",
      },
      {
        src: "/images/material-lighting.jpg",
        alt: "Alabaster and bronze architectural sconce",
        caption: "Warm evening lighting study against textured plaster.",
        span: "standard",
      },
    ],
  },
];

/** Returns only categories present in the active portfolio registry */
export function getActiveCategories(): ProjectCategory[] {
  const seen = new Set<ProjectCategory>();
  for (const project of PROJECTS) {
    seen.add(project.category);
  }
  return Array.from(seen);
}

export function getProjectBySlug(slug: string): ProjectEntry | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}

export function getAdjacentProjects(slug: string): {
  prev: ProjectEntry;
  next: ProjectEntry;
} {
  const index = PROJECTS.findIndex((p) => p.slug === slug);
  const safeIndex = index === -1 ? 0 : index;
  const prev = PROJECTS[(safeIndex - 1 + PROJECTS.length) % PROJECTS.length];
  const next = PROJECTS[(safeIndex + 1) % PROJECTS.length];
  return { prev, next };
}
