"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Linkedin, Mail, Moon, Sun } from "lucide-react";
import { intro } from "@/content/home";
import { personal, socials } from "@/content/portfolio";

/**
 * Three small glass pills that float at the top of the page: name on the
 * left, pages in the middle, contact on the right.
 *
 * On the homepage they appear once the desktop has pulled back. Every other
 * page passes `always`, so they are there from the start, with the current
 * page marked and a light/dark switch (on phones the switch is in the footer).
 */

const ring = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const pill = "pointer-events-auto rounded-full border border-border/60 bg-card/75 backdrop-blur-xl";
const iconBtn = `h-11 w-11 place-items-center rounded-full text-foreground/80 hover:bg-foreground/5 hover:text-foreground ${ring}`;

const NAV = [
  { href: "/projects", label: "projects", also: "/case-studies" },
  { href: "/wins", label: "wins" },
  { href: "/experience", label: "experience" },
  { href: "/blog", label: "blog" },
];

function ThemeSwitch() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const dark = mounted && resolvedTheme === "dark";
  return (
    <button type="button" aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} onClick={() => setTheme(dark ? "light" : "dark")} className={`${iconBtn} grid`}>
      {dark ? <Sun className="h-[18px] w-[18px]" aria-hidden /> : <Moon className="h-[18px] w-[18px]" aria-hidden />}
    </button>
  );
}

export function FloatingNav({ always = false }: { always?: boolean }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (always) return;
    const check = () => setScrolled(window.scrollY > window.innerHeight * 0.85);
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, [always]);

  const shown = always || scrolled;
  const mailto = `mailto:${personal.email}?subject=${encodeURIComponent(intro.ctaSubject)}`;

  return (
    <div
      className={`pointer-events-none fixed inset-x-0 top-4 z-40 transition-[opacity,visibility] duration-300 sm:top-6 ${
        shown ? "visible opacity-100" : "invisible opacity-0"
      }`}
    >
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2 px-4 sm:px-8 lg:px-20">
        <Link href="/" className={`${pill} hidden min-h-11 items-center px-4 text-[15px] text-foreground md:inline-flex ${ring}`}>
          {personal.preferredName.toLowerCase()}
        </Link>
        <nav aria-label="Pages" className={`${pill} p-1`}>
          <ul className="flex items-center text-sm sm:text-[15px]">
            {NAV.map((n) => {
              const on = pathname.startsWith(n.href) || (!!n.also && pathname.startsWith(n.also));
              return (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    aria-current={on ? "page" : undefined}
                    className={`inline-flex min-h-11 items-center rounded-full px-2.5 transition-colors hover:bg-foreground/5 hover:text-foreground sm:px-3.5 ${
                      on ? "bg-foreground/[0.07] text-foreground" : "text-muted-foreground"
                    } ${ring}`}
                  >
                    {n.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className={`${pill} flex items-center p-1`}>
          {always ? (
            <span className="hidden sm:block">
              <ThemeSwitch />
            </span>
          ) : null}
          <a
            href={socials.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn (opens in a new tab)"
            className={`${iconBtn} hidden sm:grid`}
          >
            <Linkedin className="h-[18px] w-[18px]" aria-hidden />
          </a>
          <a href={mailto} aria-label={`${intro.ctaLabel} by email`} className={`${iconBtn} grid`}>
            <Mail className="h-[18px] w-[18px]" aria-hidden />
          </a>
        </div>
      </div>
    </div>
  );
}
