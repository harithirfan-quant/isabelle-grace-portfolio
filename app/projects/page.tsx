import type { Metadata } from "next";
import Link from "next/link";
import { Projects } from "@/components/sections/projects";
import { SkillsRadar } from "@/components/sections/skills-radar";
import { Contact } from "@/components/sections/contact";
import { Footer } from "@/components/footer";
import { site } from "@/content/portfolio";

const title = "Projects · Isabelle Grace";
const description = "Team projects Isabelle Grace has worked on, including Trajectory, SuriaSnap and Tera, plus the career sessions she co-hosted.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/projects" },
  openGraph: { title, description, url: `${site.url}/projects`, type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

/**
 * Team projects, skills and the contact form.
 * These sections used to sit on the long homepage. They moved here unchanged
 * when the homepage became one compact screen.
 */
export default function Page() {
  return (
    <>
      <main className="pt-24 sm:pt-28">
        <div className="container">
          <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
            <Link href="/" className="inline-flex min-h-11 min-w-11 items-center hover:text-foreground">
              Home
            </Link>
            <span className="mx-2 text-border" aria-hidden>·</span>
            <span aria-current="page">Projects</span>
          </nav>
          <h1 className="mt-2 text-[2.5rem] font-normal leading-[1.1] tracking-[-0.02em]">Projects</h1>
        </div>
        <Projects />
        <SkillsRadar />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
