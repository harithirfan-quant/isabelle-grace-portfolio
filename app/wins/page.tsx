import type { Metadata } from "next";
import Link from "next/link";
import { Wall } from "@/components/desktop/wall";
import { Timeline } from "@/components/sections/timeline";
import { Press } from "@/components/sections/press";
import { Certifications } from "@/components/sections/certifications";
import { Footer } from "@/components/footer";
import { site } from "@/content/portfolio";

const title = "Wins · Isabelle Grace";
const description = "Isabelle Grace's awards, competition results, press features and certificates, including Huawei Sales Elite 1st Place and the 2nd SEDA Innovation Challenge.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/wins" },
  openGraph: { title, description, url: `${site.url}/wins`, type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

/**
 * The full awards gallery, highlights timeline, press (As featured in) and all certifications.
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
            <span aria-current="page">Wins</span>
          </nav>
          <h1 className="mt-2 text-[2.5rem] font-normal leading-[1.1] tracking-[-0.02em]">Wins</h1>
        </div>
        <div className="pt-12">
          <Wall />
        </div>
        <Timeline />
        <Press />
        <Certifications />
      </main>
      <Footer />
    </>
  );
}
