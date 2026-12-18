/**
 * Where each old homepage section lives now.
 *
 * The homepage used to hold every section. It is now one compact screen, and
 * the full sections moved to three deeper pages. Old links such as
 * isabelle.hietech.my/#ambassador still work: the homepage reads the hash and
 * sends the visitor to the page that holds that section (see HashRedirect).
 */
export const sectionPage: Record<string, string> = {
  hero: "/",
  spotlight: "/experience",
  projects: "/projects",
  skills: "/projects",
  contact: "/projects",
  wall: "/wins",
  highlights: "/wins",
  press: "/wins",
  certifications: "/wins",
  about: "/experience",
  experience: "/experience",
  ambassador: "/experience",
  education: "/experience",
};

/** The full URL path for a section id, e.g. "ambassador" -> "/experience#ambassador". */
export function sectionHref(id: string) {
  const page = sectionPage[id] ?? "/";
  return page === "/" ? "/" : `${page}#${id}`;
}
