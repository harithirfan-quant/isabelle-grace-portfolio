import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { MacHero } from "@/components/home/mac/mac-hero";
import { FloatingNav } from "@/components/home/mac/floating-nav";
import { HashRedirect } from "@/components/home/hash-redirect";
import { homeSections, intro, type HomeCard, type HomeSection } from "@/content/home";
import { personal, resume, socials } from "@/content/portfolio";
import { homeJsonLd, toJsonLdScript } from "@/lib/structured-data";

// The home page's own canonical URL. Blog and case study pages set theirs.
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

/**
 * The homepage.
 *
 * Opens on a Mac desktop (real HTML) that pulls back into a 3D display as
 * you scroll, then the intro and three rows of photo cards. Each card links
 * to the detail on /projects, /wins, /experience or a case study. Old
 * #section links are forwarded there by HashRedirect.
 */

const SMALL_LINKS = [
  ...(resume.available ? [{ href: resume.file, label: "Resume" }] : []),
  { href: socials.linkedin, label: "LinkedIn" },
];

const ring = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent";
const wrap = "mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-20";

function Card({ card, small }: { card: HomeCard; small: boolean }) {
  const external = card.href.startsWith("http");
  const media = (
    <span
      className={`relative block overflow-hidden rounded-[20px] bg-secondary ${small ? "aspect-[4/3]" : "aspect-[16/9]"}`}
      style={card.tint ? { background: card.tint } : undefined}
    >
      {card.image ? (
        <Image
          src={card.image}
          alt=""
          fill
          sizes={small ? "(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw" : "(min-width: 1024px) 640px, 100vw"}
          className={`transition-transform duration-500 motion-safe:group-hover:scale-[1.02] ${
            card.fit === "contain" ? "object-contain p-[12%]" : "object-cover"
          }`}
          style={card.focus ? { objectPosition: card.focus } : undefined}
        />
      ) : (
        <span className="absolute inset-x-6 bottom-6 block font-display text-[1.65rem] font-medium leading-[1.1] tracking-[-0.01em] text-foreground sm:text-3xl">
          {card.title}
        </span>
      )}
      <span className="absolute left-4 top-4 inline-flex items-center rounded-full bg-white/95 px-3 py-1 text-[13px] text-[#1d1d1f] sm:left-5 sm:top-5">
        {card.org}
        <span aria-hidden className="mx-1.5 text-[#86868b]">
          •
        </span>
        <span className="text-[#6e6e73]">{card.year}</span>
      </span>
    </span>
  );
  const text = (
    <span className="mt-3 block px-1">
      {card.image ? (
        <span className="font-medium text-foreground decoration-foreground/30 underline-offset-4 group-hover:underline">
          {card.title}
          {external ? <ArrowUpRight className="ml-0.5 inline h-3.5 w-3.5 align-[-1px] text-muted-foreground" aria-hidden /> : null}
        </span>
      ) : null}
      <span className={`block text-sm leading-snug text-muted-foreground ${card.image ? "mt-0.5" : ""}`}>{card.line}</span>
      {card.awards?.map((a) => (
        <span key={a} className="mt-1 block text-[13px] leading-snug text-[hsl(338_72%_36%)]">
          {a}
        </span>
      ))}
      {external ? <span className="sr-only"> (opens in a new tab)</span> : null}
    </span>
  );
  const cls = `group block rounded-[22px] ${ring}`;
  return external ? (
    <a href={card.href} target="_blank" rel="noopener noreferrer" className={cls}>
      {media}
      {text}
    </a>
  ) : (
    <Link href={card.href} className={cls}>
      {media}
      {text}
    </Link>
  );
}

function Section({ section }: { section: HomeSection }) {
  const small = section.columns === 3;
  return (
    <section aria-labelledby={`s-${section.id}`} className="mt-14 sm:mt-20">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id={`s-${section.id}`} className="text-sm font-medium text-muted-foreground">
          {section.label}
        </h2>
        <Link
          href={section.moreHref}
          aria-label={`See all: ${section.moreLabel}`}
          className={`-my-3 inline-flex min-h-11 min-w-11 items-center justify-end text-sm text-muted-foreground underline decoration-foreground/20 underline-offset-4 hover:text-foreground ${ring}`}
        >
          See all
        </Link>
      </div>
      <ul
        className={`mt-4 grid grid-cols-1 gap-x-5 gap-y-8 ${small ? "sm:grid-cols-2 lg:grid-cols-3" : "md:grid-cols-2"}`}
      >
        {section.cards.map((card) => (
          <li key={card.title} className="min-w-0">
            <Card card={card} small={small} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function Home() {
  const mailto = `mailto:${personal.email}?subject=${encodeURIComponent(intro.ctaSubject)}`;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLdScript(homeJsonLd) }} />
      <HashRedirect />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-foreground focus:px-4 focus:py-2 focus:text-background"
      >
        Skip to content
      </a>
      <FloatingNav />

      <MacHero />

      <main id="main" className={`${wrap} relative pb-16`}>
        <section aria-labelledby="intro-name" className="pt-8 sm:pt-6">
          <h1 id="intro-name" className="text-[2.5rem] font-normal leading-[1.1] tracking-[-0.02em]">
            {intro.name}
          </h1>
          <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-muted-foreground">{intro.positioning}</p>
          <p className="mt-1 max-w-2xl text-[17px] leading-relaxed text-muted-foreground">{personal.tagline}</p>

          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
            <a
              href={mailto}
              className={`inline-flex min-h-11 items-center rounded-full bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-90 ${ring}`}
            >
              {intro.ctaLabel}
            </a>
          </div>

          <ul className="mt-3 flex flex-wrap gap-x-1 text-sm text-muted-foreground" aria-label="Resume and profiles">
            <li>
              <a
                href={`mailto:${personal.email}`}
                className={`-ml-2 inline-flex min-h-11 items-center break-all rounded-md px-2 underline decoration-foreground/20 underline-offset-4 hover:text-foreground ${ring}`}
              >
                {personal.email}
              </a>
            </li>
            {SMALL_LINKS.map((l) => (
              <li key={l.label}>
                <a
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-md px-2 underline decoration-foreground/20 underline-offset-4 transition-colors hover:text-foreground ${ring}`}
                >
                  {l.label}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        {homeSections.map((s) => (
          <Section key={s.id} section={s} />
        ))}
      </main>

      <footer className={`${wrap} pb-10 text-[13px] leading-relaxed text-muted-foreground`}>
        <p>
          © {new Date().getFullYear()} {personal.fullName}
        </p>
      </footer>
    </div>
  );
}
