/**
 * ============================================================================
 *  DESKTOP WINDOWS
 * ============================================================================
 *  What the windows on the homepage desktop show: Notes (About), Messages
 *  (Contact), Finder (Work) and Photos (Wins). Most of it is read straight
 *  from content/portfolio.ts and content/home.ts, so a change there shows up
 *  here too. Only the picks and the short labels live in this file.
 * ============================================================================
 */

import { about, education, experience, projects, trophyCase } from "./portfolio";

export type NoteRow = { lead: string; detail: string; when: string };

/** "Sep 2026 to Present" -> "2026 to now", "Jul 2025 to Sep 2025" -> "2025". */
function years(dates: string) {
  const ys = dates.match(/\d{4}/g) ?? [];
  const first = ys[0] ?? "";
  if (/present/i.test(dates)) return `${first} to now`;
  const last = ys[ys.length - 1] ?? first;
  return first === last ? first : `${first} to ${last}`;
}

const seen = new Set<string>();
export const workHistory: NoteRow[] = experience
  .filter((e) => {
    // One row per company: the newest role wins.
    if (seen.has(e.company)) return false;
    seen.add(e.company);
    return true;
  })
  .map((e) => ({
    lead: e.company.replace(/\s*\(Official\)/, ""),
    detail: e.role,
    when: years(e.dates),
  }));

export const studies: NoteRow[] = education.map((e) => ({
  lead: e.school,
  detail: e.degree,
  when: years(e.dates),
}));

export const honours: NoteRow[] = trophyCase.map((t) => {
  const [lead, ...rest] = t.title.split(": ");
  return {
    lead: rest.length ? lead : t.title,
    detail: rest.length ? `${rest.join(": ")}, ${t.issuer}` : t.issuer,
    when: (t.date.match(/\d{4}/) ?? [t.date])[0],
  };
});

export const focusAreas = about.skillTags.slice(0, 5);

export type FinderItem = { title: string; line: string; image: string; href: string; site: string };

const caseStudy: Record<string, string> = {
  SuriaSnap: "/case-studies/suriasnap",
  Trajectory: "/case-studies/trajectory",
};

export const finderItems: FinderItem[] = projects.map((p) => ({
  title: p.title,
  // The first sentence of the project description.
  line: p.description.split(". ")[0].replace(/\.$/, "") + ".",
  image: p.image,
  href: caseStudy[p.title] ?? p.url,
  site: p.url.replace(/^https?:\/\/(www\.)?/, ""),
}));

export type Photo = { src: string; title: string; org: string; year: string; href: string; focus?: string };

/** Every real photo on the site, newest first. */
export const photos: Photo[] = [
  { src: "/achievements/sic2026-awards.jpg", title: "Consolation Prize + Best Poster, 2nd SIC 2026", org: "SEDA Innovation Challenge", year: "2026", href: "/wins#wall" },
  { src: "/achievements/sic2026-stage.jpg", title: "On stage at the 2nd SIC 2026", org: "SEDA / ISES 2026, KLCC", year: "2026", href: "/wins#wall" },
  { src: "/achievements/sic2026-pitch.jpg", title: "Pitching at the 2nd SIC 2026", org: "SEDA / ISES 2026, KLCC", year: "2026", href: "/wins#wall" },
  { src: "/achievements/sic2026-booth.jpg", title: "At the booth, 2nd SIC 2026", org: "SEDA / ISES 2026, KLCC", year: "2026", href: "/wins#wall" },
  { src: "/ambassador/jul-2026.jpg", title: "Personal Branding ft. LinkedIn", org: "MyNext by TalentCorp", year: "2026", href: "/experience#ambassador" },
  { src: "/ambassador/apr-2026.jpg", title: "Career Realities & MyNext Platform Benefits", org: "MyNext by TalentCorp", year: "2026", href: "/experience#ambassador" },
  { src: "/ambassador/march-2026.jpg", title: "Career Accelerator: Master Your Pitch & Profile", org: "MyNext by TalentCorp", year: "2026", href: "/experience#ambassador" },
  { src: "/ambassador/dec-2025.jpg", title: "New Year, New Me (MyNext Virtual Talk)", org: "MyNext by TalentCorp", year: "2025", href: "/experience#ambassador" },
  { src: "/ambassador/nov-2025.jpg", title: "Internship Market Week", org: "MyNext by TalentCorp", year: "2025", href: "/experience#ambassador" },
];

/** The paragraph from her About on the kind of role she wants. */
export const lookingFor = about.bio[about.bio.length - 1];

/** The first three highlights from her About. */
export const workExamples = about.milestones.slice(0, 3).map((m) => m.replace(/\.$/, ""));
