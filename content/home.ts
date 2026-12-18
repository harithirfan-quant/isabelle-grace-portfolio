/**
 * ============================================================================
 *  HOMEPAGE CONTENT
 * ============================================================================
 *  The homepage opens on a Mac desktop that pulls back into a 3D display as
 *  you scroll, then shows the intro and three rows of photo cards. Every fact
 *  here is taken from content/portfolio.ts (or content/case-studies.ts), so
 *  keep the two in step when something changes.
 *
 *  Card: title, org, year, one line, where it goes, and a photo. `image` is
 *  optional: a card without one shows its title large on a soft colour.
 * ============================================================================
 */

export type HomeCard = {
  title: string;
  org: string;
  year: string;
  line: string;
  href: string;
  image?: string;
  /** How the photo sits in the card: "cover" crops it, "contain" shows all of it. */
  fit?: "cover" | "contain";
  /** CSS object-position for cropped photos, e.g. "center 30%". */
  focus?: string;
  /** Soft colour behind a card with no photo, or behind a contained one. */
  tint?: string;
  awards?: string[];
};

export type HomeSection = {
  id: string;
  label: string;
  moreHref: string;
  moreLabel: string;
  /** Cards per row on wide screens. */
  columns: 2 | 3;
  cards: HomeCard[];
};

export const intro = {
  name: "Isabelle Grace",
  positioning: "Open to roles in business, people operations and L&D.",
  ctaLabel: "Email me",
  ctaSubject: "Opportunity for Isabelle (from isabelle.hietech.my)",
};

/** The widget on the desktop: a short list, newest first. */
export const desktopWidget = {
  subtitle: "International Business · UniMAP",
  rows: [
    { org: "Huawei Malaysia", role: "1st Place (B2C), Sales Elite Challenge", year: "2026", href: "/wins#highlights", color: "#ff8fb8" },
    { org: "Bintulu Port", role: "Industrial Trainee, risk and L&D", year: "2026", href: "/experience#experience", color: "#f9a8d4" },
    { org: "SEDA Innovation Challenge", role: "Consolation Prize + Best Poster", year: "2026", href: "/wins#wall", color: "#fbcfe8" },
    { org: "MyNext by TalentCorp", role: "Campus Ambassador", year: "2025", href: "/experience#ambassador", color: "#fda4af" },
  ],
};

export const homeSections: HomeSection[] = [
  {
    id: "wins",
    label: "Wins",
    moreHref: "/wins",
    moreLabel: "All awards, press and certificates",
    columns: 3,
    cards: [
      {
        title: "Huawei Sales Elite, 1st Place",
        org: "Huawei Malaysia",
        year: "2026",
        line: "1st Place (B2C) and the Best Solution Design Award, 2026.",
        href: "/wins#highlights",
        tint: "linear-gradient(135deg,#fce7f3,#ffe4e6 55%,#fff1f2)",
      },
      {
        title: "Consolation Prize + Best Poster, 2nd SIC 2026",
        org: "SEDA Innovation Challenge",
        year: "2026",
        line: "Team HazyHorlick, at ISES 2026 in KLCC.",
        href: "/wins#wall",
        image: "/achievements/sic2026-awards.jpg",
        focus: "center 35%",
      },
      {
        title: "VoltVision Grand Finalist",
        org: "Institute and Faculty of Actuaries × PIAM",
        year: "2026",
        line: "IFoA × PIAM VoltVision Challenge 2026, with team HIETech.",
        href: "/wins#highlights",
        tint: "linear-gradient(135deg,#ede9fe,#fae8ff 55%,#fdf4ff)",
      },
      {
        title: "IEC 2026 Finalist",
        org: "IIUM Putrajaya",
        year: "2026",
        line: "International Entrepreneurship Convention, with team HIETech.",
        href: "/wins#highlights",
        tint: "linear-gradient(135deg,#ffe4e6,#fef3c7 55%,#fff7ed)",
      },
      {
        title: "RIYI 3rd Place",
        org: "REHDA Institute Youth Initiative",
        year: "2026",
        line: "Outstanding Achievement, RIYI Mentorship Programme.",
        href: "/wins#wall",
        tint: "linear-gradient(135deg,#fdf2f8,#fce7f3 55%,#fbcfe8)",
      },
      {
        title: "Dean's Award",
        org: "Universiti Malaysia Perlis",
        year: "2025",
        line: "3.95 GPA in Sem 1 2025, overall 3.80 / 4.00.",
        href: "/experience#education",
        tint: "linear-gradient(135deg,#fae8ff,#fce7f3 55%,#fff1f2)",
      },
    ],
  },
  {
    id: "experience",
    label: "Experience",
    moreHref: "/experience",
    moreLabel: "Full experience, ambassador months and education",
    columns: 2,
    cards: [
      {
        title: "Bintulu Port trainee",
        org: "Bintulu Port Holdings Berhad",
        year: "2026",
        line: "Enterprise Risk Management, then Learning and Capability Management.",
        href: "/experience#spotlight",
        tint: "linear-gradient(135deg,#fce7f3,#e0e7ff 60%,#f5f3ff)",
      },
      {
        title: "Campus Ambassador",
        org: "MyNext by TalentCorp",
        year: "2025",
        line: "Nine months representing MyNext on campus.",
        href: "/experience#ambassador",
        image: "/ambassador/nov-2025.jpg",
        focus: "center 35%",
      },
      {
        title: "Co-host, Personal Branding ft. LinkedIn",
        org: "MyNext by TalentCorp",
        year: "2026",
        line: "Virtual session that reached students nationally.",
        href: "/experience#ambassador",
        image: "/ambassador/jul-2026.jpg",
        fit: "contain",
        tint: "#fdf2f8",
      },
      {
        title: "Bachelor of Business, International Business",
        org: "Universiti Malaysia Perlis",
        year: "2024",
        line: "Oct 2024 to Oct 2027. CGPA 3.80 / 4.00.",
        href: "/experience#education",
        image: "/logos/unimap.png",
        fit: "contain",
        tint: "#ffffff",
      },
    ],
  },
  {
    id: "built",
    label: "Team projects",
    moreHref: "/projects",
    moreLabel: "All projects",
    columns: 3,
    cards: [
      {
        title: "Trajectory",
        org: "trajectory.hietech.my",
        year: "2026",
        line: "Real career paths, with salaries shown upfront.",
        href: "/case-studies/trajectory",
        image: "/projects/trajectory-landing.jpg",
        focus: "center top",
      },
      {
        title: "SuriaSnap",
        org: "suriasnap.my",
        year: "2026",
        line: "Solar savings calculator for Malaysian homes.",
        href: "/case-studies/suriasnap",
        awards: ["Consolation Prize + Best Poster, 2nd SIC 2026"],
        image: "/projects/suriasnap-landing.jpg",
        focus: "center top",
      },
      {
        title: "Tera",
        org: "tera.hietech.my",
        year: "2026",
        line: "Shift-closing logbook for halal-certified F&B outlets.",
        href: "https://tera.hietech.my",
        image: "/projects/tera-landing.jpg",
        focus: "center top",
      },
    ],
  },
];
