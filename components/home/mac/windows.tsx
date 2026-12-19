"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Copy, Check } from "lucide-react";
import { desktopWidget, intro } from "@/content/home";
import { contact, personal, resume, socials } from "@/content/portfolio";
import { finderItems, focusAreas, honours, lookingFor, photos, studies, workExamples, workHistory, type NoteRow } from "@/content/desktop";

/**
 * The app windows that open on the homepage desktop. They are non-modal:
 * the desktop behind stays usable, Escape or the red button closes a window,
 * and the title bar drags it on a wide screen.
 */

export type WinId = "notes" | "messages" | "finder" | "photos";
export type NotesTab = "experience" | "wins" | "projects";
export type Rect = { x: number; y: number; w: number; h: number };

const ring = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c2185b]";
const muted = "text-[#6e6e73]";

type FrameProps = {
  id: WinId;
  title: string;
  rect: Rect;
  z: number;
  canDrag: boolean;
  maximised: boolean;
  onClose: () => void;
  onFocus: () => void;
  onMove: (x: number, y: number) => void;
  onToggleMax: () => void;
  /** A taller header with the avatar, like a chat window. */
  person?: boolean;
  children: ReactNode;
};

export function WindowFrame({
  id,
  title,
  rect,
  z,
  canDrag,
  maximised,
  onClose,
  onFocus,
  onMove,
  onToggleMax,
  person,
  children,
}: FrameProps) {
  const ref = useRef<HTMLElement>(null);
  const titleId = `win-${id}-title`;

  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);

  function startDrag(e: PointerEvent<HTMLElement>) {
    if (!canDrag || e.button !== 0 || (e.target as HTMLElement).closest("button,a")) return;
    const sx = e.clientX;
    const sy = e.clientY;
    const { x: ox, y: oy } = rect;
    const bar = e.currentTarget;
    bar.setPointerCapture(e.pointerId);
    const move = (ev: globalThis.PointerEvent) => onMove(ox + ev.clientX - sx, oy + ev.clientY - sy);
    const up = () => {
      bar.removeEventListener("pointermove", move);
      bar.removeEventListener("pointerup", up);
      bar.removeEventListener("pointercancel", up);
    };
    bar.addEventListener("pointermove", move);
    bar.addEventListener("pointerup", up);
    bar.addEventListener("pointercancel", up);
  }

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === "Escape") {
      e.stopPropagation();
      onClose();
    }
  }

  const lights = (
    <div className="hidden items-center sm:flex">
      <button type="button" onClick={onClose} aria-label={`Close ${title}`} className={`group grid h-7 w-6 place-items-center rounded-full ${ring}`}>
        <span aria-hidden className="h-3 w-3 rounded-full border border-black/10 bg-[#ff5f57]" />
      </button>
      <button type="button" onClick={onClose} aria-label={`Minimise ${title}`} className={`grid h-7 w-6 place-items-center rounded-full ${ring}`}>
        <span aria-hidden className="h-3 w-3 rounded-full border border-black/10 bg-[#febc2e]" />
      </button>
      <button
        type="button"
        onClick={onToggleMax}
        aria-label={maximised ? `Restore ${title}` : `Zoom ${title}`}
        aria-pressed={maximised}
        className={`hidden h-7 w-6 place-items-center rounded-full sm:grid ${ring}`}
      >
        <span aria-hidden className="h-3 w-3 rounded-full border border-black/10 bg-[#28c840]" />
      </button>
    </div>
  );

  const closeText = (
    <button
      type="button"
      onClick={onClose}
      className={`ml-auto inline-flex min-h-11 items-center rounded-full px-3 text-[15px] font-medium text-[#c2185b] sm:hidden ${ring}`}
    >
      Done
    </button>
  );

  return (
    <section
      ref={ref}
      role="dialog"
      aria-labelledby={titleId}
      tabIndex={-1}
      onPointerDown={onFocus}
      onFocus={onFocus}
      onKeyDown={onKeyDown}
      className="absolute flex flex-col overflow-hidden rounded-[16px] border border-black/10 bg-white text-[#1d1d1f] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.45)] outline-none motion-safe:animate-[win-in_180ms_ease-out]"
      style={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h, zIndex: z }}
    >
      {person ? (
        <header
          onPointerDown={startDrag}
          onDoubleClick={canDrag ? onToggleMax : undefined}
          className={`relative flex shrink-0 select-none flex-col items-center border-b border-black/[0.08] bg-[#f6f6f6] px-3 pb-3 pt-3 ${canDrag ? "touch-none sm:cursor-grab" : ""}`}
        >
          <div className="absolute left-3 top-3">{lights}</div>
          <div className="absolute right-2 top-1.5">{closeText}</div>
          <Image src={personal.photo} alt="" width={56} height={56} className="h-14 w-14 rounded-full object-cover object-top" />
          <h2 id={titleId} className="mt-2 text-[15px] font-medium lowercase">
            {title}
          </h2>
        </header>
      ) : (
        <header
          onPointerDown={startDrag}
          onDoubleClick={canDrag ? onToggleMax : undefined}
          className={`flex h-12 shrink-0 select-none items-center gap-3 border-b border-black/[0.08] bg-[#f6f6f6] px-3 ${canDrag ? "touch-none sm:cursor-grab" : ""}`}
        >
          {lights}
          <h2 id={titleId} className="truncate text-[15px] font-medium text-[#3a3a3c]">
            {title}
          </h2>
          {closeText}
        </header>
      )}
      <div className="flex min-h-0 flex-1">{children}</div>
    </section>
  );
}

/* ------------------------------------------------------------------ Notes */

function Label({ children }: { children: ReactNode }) {
  return <h4 className={`mt-6 text-xs font-semibold uppercase tracking-[0.06em] ${muted} first:mt-0`}>{children}</h4>;
}

function Rows({ rows }: { rows: NoteRow[] }) {
  return (
    <ul className="mt-2 space-y-1.5 text-[15px] leading-snug">
      {rows.map((r) => (
        <li key={r.lead + r.detail} className="flex items-baseline justify-between gap-4">
          <span className="min-w-0">
            <span className="font-semibold">{r.lead}</span>
            <span className={muted}> · {r.detail}</span>
          </span>
          <span className={`shrink-0 tabular-nums ${muted}`}>{r.when}</span>
        </li>
      ))}
    </ul>
  );
}

function MoreLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className={`mt-6 inline-flex min-h-11 items-center gap-1 rounded-md text-[15px] text-[#c2185b] hover:underline ${ring}`}
    >
      {children}
      <ChevronRight className="h-4 w-4" aria-hidden />
    </Link>
  );
}

const TABS: { id: NotesTab; label: string }[] = [
  { id: "experience", label: "Experience" },
  { id: "wins", label: "Wins" },
  { id: "projects", label: "Projects" },
];

type NoteId = "about" | "work";

export function NotesBody({
  tab,
  onTab,
  onContact,
}: {
  tab: NotesTab;
  onTab: (t: NotesTab) => void;
  onContact: (el: HTMLElement) => void;
}) {
  const [note, setNote] = useState<NoteId>("about");
  const uid = useId();
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  function onTabKey(e: KeyboardEvent<HTMLButtonElement>, i: number) {
    const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = TABS[(i + dir + TABS.length) % TABS.length].id;
    onTab(next);
    tabRefs.current[next]?.focus();
  }

  const notes: { id: NoteId; title: string; preview: string }[] = [
    { id: "about", title: "about", preview: "Experience, wins and projects" },
    { id: "work", title: "what I'm looking for", preview: contact.openTo },
  ];

  return (
    <>
      <nav aria-label="Notes" className="hidden w-[230px] shrink-0 flex-col border-r border-black/[0.08] bg-[#f6f6f6] p-3 md:flex">
        <p className={`px-2 pb-2 text-xs font-semibold uppercase tracking-[0.06em] ${muted}`}>Pinned</p>
        <ul className="space-y-1">
          {notes.map((n) => {
            const on = note === n.id;
            return (
              <li key={n.id}>
                <button
                  type="button"
                  onClick={() => setNote(n.id)}
                  aria-current={on ? "true" : undefined}
                  className={`block w-full rounded-[10px] px-3 py-3 text-left ${on ? "bg-[#c2185b] text-white" : "hover:bg-black/5"} ${ring}`}
                >
                  <span className="block text-[15px] font-semibold leading-tight">{n.title}</span>
                  <span className={`mt-0.5 block truncate text-[13px] ${on ? "text-white/90" : muted}`}>{n.preview}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="min-w-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-8 pt-5 sm:px-8">
        {/* Phones have no sidebar: a small switch between the two notes. */}
        <div className="mb-4 flex gap-2 md:hidden">
          {notes.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => setNote(n.id)}
              aria-pressed={note === n.id}
              className={`inline-flex min-h-11 items-center rounded-full px-4 text-sm font-medium ${
                note === n.id ? "bg-[#c2185b] text-white" : "bg-black/5 text-[#3a3a3c]"
              } ${ring}`}
            >
              {n.title}
            </button>
          ))}
        </div>

        {note === "about" ? (
          <article className="mx-auto max-w-[620px]">
            <div className="flex items-center gap-4">
              <Image src={personal.photo} alt="" width={72} height={72} className="h-[72px] w-[72px] rounded-full object-cover object-top" />
              <div>
                <h3 className="text-2xl font-semibold leading-tight">{personal.preferredName}</h3>
                <p className={`text-[15px] ${muted}`}>{desktopWidget.subtitle}</p>
              </div>
            </div>

            <div role="tablist" aria-label="About" className="mt-6 flex gap-6 border-b border-black/10">
              {TABS.map((t, i) => {
                const on = tab === t.id;
                return (
                  <button
                    key={t.id}
                    ref={(el) => {
                      tabRefs.current[t.id] = el;
                    }}
                    type="button"
                    role="tab"
                    id={`${uid}-tab-${t.id}`}
                    aria-selected={on}
                    aria-controls={`${uid}-panel`}
                    tabIndex={on ? 0 : -1}
                    onClick={() => onTab(t.id)}
                    onKeyDown={(e) => onTabKey(e, i)}
                    className={`-mb-px inline-flex min-h-11 min-w-11 items-center justify-center border-b-2 text-[15px] ${
                      on ? "border-[#1d1d1f] font-semibold" : `border-transparent ${muted} hover:text-[#1d1d1f]`
                    } ${ring}`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            <div id={`${uid}-panel`} role="tabpanel" aria-labelledby={`${uid}-tab-${tab}`} className="pt-5">
              {tab === "experience" ? (
                <>
                  <Label>Work history</Label>
                  <Rows rows={workHistory} />
                  <Label>Education</Label>
                  <Rows rows={studies} />
                  <Label>Focus areas</Label>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {focusAreas.map((f) => (
                      <li key={f} className="rounded-full bg-black/5 px-3 py-1 text-[15px] text-[#3a3a3c]">
                        {f}
                      </li>
                    ))}
                  </ul>
                  <MoreLink href="/experience">Full experience</MoreLink>
                </>
              ) : tab === "wins" ? (
                <>
                  <Label>Honours</Label>
                  <Rows rows={honours} />
                  <MoreLink href="/wins">All wins, press and certificates</MoreLink>
                </>
              ) : (
                <>
                  <Label>Team projects</Label>
                  <Rows rows={finderItems.map((p) => ({ lead: p.title, detail: p.line, when: p.site }))} />
                  <MoreLink href="/projects">All projects</MoreLink>
                </>
              )}
            </div>
          </article>
        ) : (
          <article className="mx-auto max-w-[620px]">
            <h3 className="text-2xl font-semibold leading-tight">What I&apos;m looking for</h3>
            <p className="mt-3 text-[15px] leading-relaxed">{contact.openTo}</p>
            <p className="mt-3 text-[15px] leading-relaxed">{lookingFor}</p>
            <Label>Highlights</Label>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-[15px] leading-snug">
              {workExamples.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={(e) => onContact(e.currentTarget)}
                className={`inline-flex min-h-11 items-center rounded-full bg-[#1d1d1f] px-5 text-[15px] font-medium text-white ${ring}`}
              >
                {intro.ctaLabel}
              </button>
              <Link href="/experience" className={`inline-flex min-h-11 items-center gap-1 rounded-md px-2 text-[15px] font-medium text-[#c2185b] hover:underline ${ring}`}>
                Full experience
                <ChevronRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
          </article>
        )}
      </div>
    </>
  );
}

/* --------------------------------------------------------------- Messages */

export function MessagesBody() {
  const [copied, setCopied] = useState(false);
  const mailto = `mailto:${personal.email}?subject=${encodeURIComponent(intro.ctaSubject)}`;
  const linkedin = socials.linkedin.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

  async function copy() {
    try {
      await navigator.clipboard.writeText(personal.email);
    } catch {
      const t = document.createElement("textarea");
      t.value = personal.email;
      document.body.appendChild(t);
      t.select();
      document.execCommand("copy");
      t.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  const bubble = "max-w-[92%] rounded-[20px] bg-[#e9e9eb] px-4 py-3";

  return (
    <div className="flex min-w-0 flex-1 flex-col overflow-y-auto overscroll-contain px-4 py-4">
      <ul className="flex flex-col items-end gap-2">
        <li className={`${bubble} self-start`}>
          <p className="text-[15px] leading-snug">{contact.openTo}</p>
        </li>
        <li className={bubble}>
          <div className="flex items-center justify-between gap-3">
            <p className={`text-[13px] font-medium ${muted}`}>Email</p>
            <button
              type="button"
              onClick={copy}
              className={`-my-2 inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-4 text-sm font-medium ${ring}`}
            >
              {copied ? <Check className="h-3.5 w-3.5" aria-hidden /> : <Copy className="h-3.5 w-3.5" aria-hidden />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <a href={mailto} className={`-my-3 inline-flex items-center break-all py-3 text-[17px] underline-offset-2 hover:underline ${ring}`}>
            {personal.email}
          </a>
        </li>
        <li className={bubble}>
          <p className={`text-[13px] font-medium ${muted}`}>LinkedIn</p>
          <a
            href={socials.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className={`-my-3 inline-flex items-center gap-1 break-all py-3 text-[17px] underline-offset-2 hover:underline ${ring}`}
          >
            {linkedin}
            <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </li>
        <li className={bubble}>
          <p className={`text-[13px] font-medium ${muted}`}>Resume</p>
          <a
            href={resume.file}
            target="_blank"
            rel="noopener noreferrer"
            className={`-my-3 inline-flex items-center gap-1 py-3 text-[17px] underline-offset-2 hover:underline ${ring}`}
          >
            resume.pdf
            <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </li>
      </ul>
      <p role="status" className="sr-only">
        {copied ? "Email address copied" : ""}
      </p>
      <div className="mt-auto pt-4">
        <a
          href={mailto}
          className={`flex min-h-11 items-center justify-center rounded-full bg-[#c2185b] px-6 text-[15px] font-medium text-white ${ring}`}
        >
          Write me an email
        </a>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------- Finder */

export function FinderBody() {
  return (
    <div className="min-w-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6">
      <ul className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
        {finderItems.map((p) => {
          const external = p.href.startsWith("http");
          const inner = (
            <>
              <span className="relative block aspect-[16/10] overflow-hidden rounded-[10px] border border-black/10 bg-[#f2f2f4]">
                <Image src={p.image} alt="" fill sizes="(min-width: 1024px) 240px, (min-width: 640px) 45vw, 90vw" className="object-cover object-top" />
              </span>
              <span className="mt-2 block text-[15px] font-semibold leading-tight">
                {p.title}
                {external ? <ArrowUpRight className="ml-0.5 inline h-3.5 w-3.5 align-[-1px]" aria-hidden /> : null}
              </span>
              <span className={`block text-[13px] leading-snug ${muted}`}>{p.line}</span>
              {external ? <span className="sr-only"> (opens in a new tab)</span> : null}
            </>
          );
          const cls = `group block rounded-[12px] ${ring}`;
          return (
            <li key={p.title}>
              {external ? (
                <a href={p.href} target="_blank" rel="noopener noreferrer" className={cls}>
                  {inner}
                </a>
              ) : (
                <Link href={p.href} className={cls}>
                  {inner}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
      <MoreLink href="/projects">All projects and services</MoreLink>
    </div>
  );
}

/* ----------------------------------------------------------------- Photos */

export function PhotosBody() {
  const [open, setOpen] = useState<number | null>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const lastThumb = useRef<number>(0);
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const mounted = useRef(false);

  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    if (open !== null) backRef.current?.focus({ preventScroll: true });
    else thumbRefs.current[lastThumb.current]?.focus({ preventScroll: true });
  }, [open]);

  if (open !== null) {
    const p = photos[open];
    const go = (d: number) => setOpen((open + d + photos.length) % photos.length);
    return (
      <div
        className="flex min-w-0 flex-1 flex-col"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(1);
          if (e.key === "ArrowLeft") go(-1);
        }}
      >
        <div className="flex items-center justify-between gap-2 border-b border-black/[0.08] px-2 py-1">
          <button
            ref={backRef}
            type="button"
            onClick={() => setOpen(null)}
            className={`inline-flex min-h-11 items-center gap-1 rounded-md px-2 text-[15px] font-medium text-[#c2185b] ${ring}`}
          >
            <ChevronLeft className="h-4 w-4" aria-hidden />
            All photos
          </button>
          <div className="flex items-center">
            <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className={`grid h-11 w-11 place-items-center rounded-md hover:bg-black/5 ${ring}`}>
              <ChevronLeft className="h-5 w-5" aria-hidden />
            </button>
            <span className={`text-sm tabular-nums ${muted}`}>
              {open + 1} of {photos.length}
            </span>
            <button type="button" onClick={() => go(1)} aria-label="Next photo" className={`grid h-11 w-11 place-items-center rounded-md hover:bg-black/5 ${ring}`}>
              <ChevronRight className="h-5 w-5" aria-hidden />
            </button>
          </div>
        </div>
        <div className="relative min-h-0 flex-1 bg-[#111]">
          <Image src={p.src} alt={p.title} fill sizes="(min-width: 1024px) 760px, 100vw" className="object-contain" />
        </div>
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-4 py-3">
          <div className="min-w-0">
            <p className="text-[15px] font-semibold leading-snug">{p.title}</p>
            <p className={`text-[13px] ${muted}`}>
              {p.org} · {p.year}
            </p>
          </div>
          <Link href={p.href} className={`inline-flex min-h-11 items-center gap-1 rounded-md text-[15px] font-medium text-[#c2185b] hover:underline ${ring}`}>
            The story
            <ChevronRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-w-0 flex-1 overflow-y-auto overscroll-contain p-1">
      <ul className="grid grid-cols-2 gap-1 sm:grid-cols-3">
        {photos.map((p, i) => (
          <li key={p.src}>
            <button
              ref={(el) => {
                thumbRefs.current[i] = el;
              }}
              type="button"
              onClick={() => {
                lastThumb.current = i;
                setOpen(i);
              }}
              aria-label={`${p.title}, ${p.year}`}
              className={`relative block aspect-square w-full overflow-hidden rounded-[4px] bg-[#f2f2f4] focus-visible:outline-offset-[-3px] ${ring}`}
            >
              <Image
                src={p.src}
                alt=""
                fill
                sizes="(min-width: 640px) 260px, 50vw"
                className="object-cover"
                style={p.focus ? { objectPosition: p.focus } : undefined}
              />
            </button>
          </li>
        ))}
      </ul>
      <div className="px-3 pb-2">
        <MoreLink href="/wins">All wins, press and certificates</MoreLink>
      </div>
    </div>
  );
}
