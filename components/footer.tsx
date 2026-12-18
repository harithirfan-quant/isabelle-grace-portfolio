"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import Link from "next/link";
import { personal, resume, socials } from "@/content/portfolio";

const SOCIAL_PROFILES = [
  { label: "LinkedIn", url: socials.linkedin },
  { label: "Instagram", url: socials.instagram },
];

const link =
  "inline-flex min-h-11 min-w-11 items-center justify-center rounded-md px-2 underline decoration-foreground/20 underline-offset-4 transition-colors hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

function ThemeLink() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const dark = mounted && resolvedTheme === "dark";
  return (
    <button type="button" onClick={() => setTheme(dark ? "light" : "dark")} className={link}>
      {dark ? "Light mode" : "Dark mode"}
    </button>
  );
}

export function Footer() {
  return (
    <footer className="container pb-10 pt-16 text-[13px] leading-relaxed text-muted-foreground">
      <ul className="-ml-2 flex flex-wrap gap-x-1 text-sm" aria-label="Site and profiles">
        <li>
          <Link href="/" className={link}>
            Home
          </Link>
        </li>
        {resume.available ? (
        <li>
          <a href={resume.file} target="_blank" rel="noopener noreferrer" className={link}>
            Resume
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </li>
        ) : null}
        {SOCIAL_PROFILES.map((p) => (
          <li key={p.label}>
            <a href={p.url} target="_blank" rel="noopener noreferrer" className={link}>
              {p.label}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </li>
        ))}
        <li>
          <ThemeLink />
        </li>
      </ul>
      <p className="mt-3">
        © {new Date().getFullYear()} {personal.fullName}
      </p>
    </footer>
  );
}
