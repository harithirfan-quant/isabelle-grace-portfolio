import type { Metadata } from "next";
import Link from "next/link";
import { About } from "@/components/sections/about";
import { Experience } from "@/components/sections/experience";
import { Spotlight } from "@/components/sections/spotlight";
import { Ambassador } from "@/components/sections/ambassador";
import { Education } from "@/components/sections/education";
import { Footer } from "@/components/footer";
import { site } from "@/content/portfolio";

const title = "Experience · Isabelle Grace";
const description = "Isabelle Grace's industrial training at Bintulu Port, her MyNext Campus Ambassador months, and her International Business degree at UniMAP.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/experience" },
  openGraph: { title, description, url: `${site.url}/experience`, type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

/**
 * About, full experience, the MyNext Campus Ambassador month by month, and education.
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
            <span aria-current="page">Experience</span>
          </nav>
          <h1 className="mt-2 text-[2.5rem] font-normal leading-[1.1] tracking-[-0.02em]">Experience</h1>
        </div>
        <About />
        <Experience />
        <Spotlight />
        <Ambassador />
        <Education />
      </main>
      <Footer />
    </>
  );
}
