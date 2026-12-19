"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from "react";
import { Briefcase, FileText, FolderOpen, Mail, NotebookPen, Search, Trophy } from "lucide-react";
import { OPEN_COMMAND_EVENT } from "@/components/command-palette";
import { desktopWidget, intro } from "@/content/home";
import { personal, resume } from "@/content/portfolio";
import { GREETING_PATH, GREETING_VIEWBOX } from "./greeting-path";
import dynamic from "next/dynamic";
import type { NotesTab, Rect, WinId } from "./windows";

// The windows load only when one is first opened, so they cost the first
// paint nothing.
const load = () => import("./windows");
const WindowFrame = dynamic(() => load().then((m) => m.WindowFrame), { ssr: false });
const NotesBody = dynamic(() => load().then((m) => m.NotesBody), { ssr: false });
const MessagesBody = dynamic(() => load().then((m) => m.MessagesBody), { ssr: false });
const FinderBody = dynamic(() => load().then((m) => m.FinderBody), { ssr: false });
const PhotosBody = dynamic(() => load().then((m) => m.PhotosBody), { ssr: false });

/**
 * The Mac-style desktop that opens the homepage. It is real HTML, so every
 * link works at any size: the hero scales this whole layer onto the 3D
 * display's screen as you scroll.
 */

const ring = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

function Clock() {
  const [now, setNow] = useState<string>("");
  useEffect(() => {
    const fmt = () =>
      new Date().toLocaleString("en-MY", { weekday: "short", hour: "numeric", minute: "2-digit", hour12: true });
    setNow(fmt());
    const id = window.setInterval(() => setNow(fmt()), 30_000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <span className="min-w-[88px] text-right tabular-nums" aria-hidden>
      {now}
    </span>
  );
}

/** "hey! i'm isabelle", drawn as a dotted outline in a handwriting face. */
function Greeting() {
  return (
    <svg viewBox={GREETING_VIEWBOX} className="h-auto w-[min(78vw,620px)]" role="img" aria-label="hey! i'm isabelle">
      <path
        d={GREETING_PATH}
        fill="none"
        stroke="rgba(255,255,255,0.92)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="0.01 5"
      />
    </svg>
  );
}

type DockItem = {
  href: string;
  label: string;
  Icon: typeof FolderOpen;
  bg: string;
  dark?: boolean;
  external?: boolean;
  win?: WinId;
  tab?: NotesTab;
};

const DOCK: DockItem[] = [
  { href: "/projects", label: "Projects", Icon: FolderOpen, bg: "linear-gradient(180deg,#ff9ec7,#db2777)", win: "finder" },
  { href: "/wins", label: "Wins", Icon: Trophy, bg: "linear-gradient(180deg,#ffd0a1,#f97362)", win: "photos" },
  { href: "/experience", label: "Experience", Icon: Briefcase, bg: "linear-gradient(180deg,#d8b4fe,#9333ea)", win: "notes", tab: "experience" },
  { href: "/blog", label: "Blog", Icon: NotebookPen, bg: "linear-gradient(180deg,#ffe4ef,#fbb6ce)", dark: true },
  { href: resume.file, label: "Resume", Icon: FileText, bg: "linear-gradient(180deg,#ffffff,#dfe3ea)", dark: true, external: true },
];

const TITLES: Record<WinId, string> = {
  notes: `${personal.preferredName.split(" ")[0]}'s Notes`,
  messages: personal.preferredName.toLowerCase(),
  finder: "Projects",
  photos: "Photos",
};

/** Preferred window sizes on a wide screen. */
const SIZES: Record<WinId, [number, number]> = {
  notes: [900, 620],
  messages: [460, 560],
  finder: [780, 470],
  photos: [780, 580],
};

type Win = { id: WinId; rect: Rect; max: boolean };

const MENU_H = 36; // the menu bar on sm and up
const DOCK_ROOM = 104; // keep windows clear of the dock

function placeWindow(id: WinId, W: number, H: number, count: number): Rect {
  const [tw, th] = SIZES[id];
  const w = Math.min(tw, W - 48);
  const h = Math.min(th, H - MENU_H - DOCK_ROOM - 16);
  if (id === "messages") return { x: Math.min(150, W - w - 16), y: MENU_H + 12, w, h };
  const step = 24 * count;
  const x = Math.max(16, (W - w) / 2 + step);
  const y = MENU_H + Math.max(16, (H - MENU_H - DOCK_ROOM - h) / 2) + step / 2;
  return { x, y, w, h };
}

/** Plain clicks open a window; cmd, ctrl or middle clicks still follow the link. */
function plainClick(e: ReactMouseEvent) {
  return !(e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey);
}

export function Desktop({ interactive = true }: { interactive?: boolean }) {
  const mailto = `mailto:${personal.email}?subject=${encodeURIComponent(intro.ctaSubject)}`;
  const tab = interactive ? undefined : -1;

  const rootRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [wins, setWins] = useState<Win[]>([]); // last one is in front
  const [notesTab, setNotesTab] = useState<NotesTab>("experience");
  const triggers = useRef<Partial<Record<WinId, HTMLElement | null>>>({});

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.offsetWidth, h: el.offsetHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const phone = size.w > 0 && size.w < 640;

  const openWin = useCallback(
    (id: WinId, trigger?: HTMLElement | null, notes?: NotesTab) => {
      if (notes) setNotesTab(notes);
      if (trigger) triggers.current[id] = trigger;
      setWins((ws) => {
        const found = ws.find((w) => w.id === id);
        if (found) return [...ws.filter((w) => w.id !== id), found];
        const el = rootRef.current;
        const W = el?.offsetWidth ?? 1280;
        const H = el?.offsetHeight ?? 800;
        return [...ws, { id, rect: placeWindow(id, W, H, ws.length), max: false }];
      });
      // Bring focus to a window that was already open.
      window.requestAnimationFrame(() =>
        document.querySelector<HTMLElement>(`[aria-labelledby="win-${id}-title"]`)?.focus({ preventScroll: true }),
      );
    },
    [],
  );

  const closeWin = (id: WinId) => {
    setWins((ws) => ws.filter((w) => w.id !== id));
    const t = triggers.current[id];
    if (t && t.isConnected) t.focus({ preventScroll: true });
  };
  const front = (id: WinId) => setWins((ws) => (ws[ws.length - 1]?.id === id ? ws : [...ws.filter((w) => w.id !== id), ws.find((w) => w.id === id)!]));
  const moveWin = (id: WinId, x: number, y: number) =>
    setWins((ws) =>
      ws.map((w) =>
        w.id === id
          ? { ...w, rect: { ...w.rect, x: Math.min(Math.max(x, 120 - w.rect.w), size.w - 120), y: Math.min(Math.max(y, MENU_H), size.h - 60) } }
          : w,
      ),
    );
  const toggleMax = (id: WinId) => setWins((ws) => ws.map((w) => (w.id === id ? { ...w, max: !w.max } : w)));

  /** Where a window sits right now, after phone layout, zoom and resizes. */
  function rectOf(w: Win): Rect {
    if (phone) return { x: 8, y: 52, w: size.w - 16, h: size.h - 52 - 92 };
    if (w.max) return { x: 8, y: MENU_H + 8, w: size.w - 16, h: size.h - MENU_H - DOCK_ROOM - 8 };
    const ww = Math.min(w.rect.w, size.w - 16);
    const hh = Math.min(w.rect.h, size.h - MENU_H - 16);
    return {
      x: Math.min(Math.max(w.rect.x, 120 - ww), size.w - 120),
      y: Math.min(Math.max(w.rect.y, MENU_H), size.h - 60),
      w: ww,
      h: hh,
    };
  }

  const frontId = wins[wins.length - 1]?.id;
  const isOpen = (id?: WinId) => !!id && wins.some((w) => w.id === id);
  // Fetch the window code once the page is idle, so the first click is instant.
  useEffect(() => {
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    if (idle) idle(() => void load(), { timeout: 4000 });
    else window.setTimeout(() => void load(), 3000);
  }, []);

  const via = (id: WinId, notes?: NotesTab) => (e: ReactMouseEvent<HTMLElement>) => {
    if (!plainClick(e)) return;
    e.preventDefault();
    openWin(id, e.currentTarget, notes);
  };

  return (
    <div ref={rootRef} className="relative h-full w-full overflow-hidden bg-[#a35d7f] text-white [font-feature-settings:'ss01']">
      {/* Wallpaper: soft blurred colour with a fine grain, one layer. */}
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.16'/%3E%3C/svg%3E\")," +
            "radial-gradient(60% 55% at 18% 22%, #e48fb4 0%, transparent 70%)," +
            "radial-gradient(50% 45% at 82% 18%, #f2b5a7 0%, transparent 70%)," +
            "radial-gradient(70% 60% at 70% 78%, #7a3a66 0%, transparent 72%)," +
            "radial-gradient(60% 55% at 22% 82%, #b46a99 0%, transparent 70%)," +
            "linear-gradient(180deg,#c57a9c 0%,#a5628e 60%,#8a4f7c 100%)",
          backgroundBlendMode: "overlay, normal, normal, normal, normal, normal",
        }}
      />

      {/* Menu bar */}
      <div className="relative z-10 flex h-11 items-center justify-between border-b border-white/10 bg-[#3a1730]/40 px-3 text-[13px] backdrop-blur-md sm:h-9">
        <nav aria-label="Desktop menu" className="flex items-center gap-1">
          <Link href="/" tabIndex={tab} className={`flex min-h-11 items-center gap-2 rounded-md px-2 font-semibold sm:min-h-7 ${ring}`}>
            <span aria-hidden className="grid h-5 w-5 place-items-center rounded-[6px] bg-white/85 text-[10px] font-bold text-[#9d174d]">
              IG
            </span>
            {personal.preferredName}
          </Link>
          {(
            [
              { href: "/projects", label: "Work", win: "finder" },
              { href: "/experience", label: "About", win: "notes" },
            ] as const
          ).map((l) => (
            <Link
              key={l.label}
              href={l.href}
              tabIndex={tab}
              onClick={via(l.win)}
              aria-haspopup="dialog"
              className={`hidden min-h-7 items-center rounded-md px-2 text-white hover:bg-white/15 sm:inline-flex ${frontId === l.win ? "bg-white/20" : ""} ${ring}`}
            >
              {l.label}
            </Link>
          ))}
          <a
            href={mailto}
            tabIndex={tab}
            onClick={via("messages")}
            aria-haspopup="dialog"
            className={`hidden min-h-7 items-center rounded-md px-2 text-white hover:bg-white/15 sm:inline-flex ${frontId === "messages" ? "bg-white/20" : ""} ${ring}`}
          >
            Contact
          </a>
        </nav>
        <div className="flex items-center gap-3 text-white/90">
          <button
            type="button"
            tabIndex={tab}
            onClick={() => window.dispatchEvent(new Event(OPEN_COMMAND_EVENT))}
            className={`hidden h-7 w-7 place-items-center rounded-md hover:bg-white/15 sm:grid ${ring}`}
            aria-label="Search the site"
          >
            <Search className="h-4 w-4" aria-hidden />
          </button>
          <Clock />
        </div>
      </div>

      {/* Widgets */}
      <div className="relative z-10 flex items-start justify-between gap-4 px-4 pt-4 sm:px-6 sm:pt-5">
        <section
          aria-label={`${personal.preferredName}, now`}
          className="w-full max-w-[340px] rounded-[22px] border border-white/25 bg-[#3a1730]/45 p-3.5 backdrop-blur-xl"
        >
          <div className="flex items-center gap-3 border-b border-white/20 pb-3">
            <Image src={personal.photo} alt="" width={48} height={48} className="h-12 w-12 rounded-full object-cover object-top" />
            <div className="min-w-0">
              <p className="text-[15px] font-semibold leading-tight">{personal.preferredName}</p>
              <p className="truncate text-[13px] text-white/90">{desktopWidget.subtitle}</p>
            </div>
          </div>
          <ul className="mt-2 space-y-1.5">
            {desktopWidget.rows.map((r) => (
              <li key={r.org}>
                <Link
                  href={r.href}
                  tabIndex={tab}
                  className={`flex items-start gap-2.5 rounded-[8px] bg-white/10 px-2.5 py-2 transition-colors hover:bg-white/15 ${ring}`}
                >
                  <span aria-hidden className="mt-0.5 h-8 w-[3px] shrink-0 rounded-full" style={{ background: r.color }} />
                  <span className="min-w-0 flex-1">
                    <span className="flex justify-between gap-2 text-[13px] font-semibold leading-tight">
                      {r.org}
                      <span className="font-normal tabular-nums text-white/90">{r.year}</span>
                    </span>
                    <span className="block truncate text-xs text-white/90">{r.role}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <Link
          href="/wins"
          tabIndex={tab}
          onClick={via("photos")}
          aria-haspopup="dialog"
          className={`group relative hidden h-[170px] w-[290px] shrink-0 overflow-hidden rounded-[22px] border border-white/30 lg:block ${ring}`}
        >
          <Image
            src="/achievements/sic2026-awards.jpg"
            alt=""
            fill
            sizes="290px"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
          <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
          <span className="absolute bottom-3 left-3 rounded-[10px] bg-black/45 px-2.5 py-1.5 text-left leading-tight backdrop-blur-md">
            <span className="block text-[14px] font-semibold">Wins</span>
            <span className="block text-xs text-white">Awards, press and certificates</span>
          </span>
        </Link>
      </div>

      {/* Greeting */}
      <div className="pointer-events-none absolute inset-x-0 top-[64%] z-0 flex -translate-y-1/2 justify-center sm:top-1/2">
        <Greeting />
      </div>

      {/* Windows */}
      {size.w > 0
        ? wins.map((w, i) => (
            <WindowFrame
              key={w.id}
              id={w.id}
              title={TITLES[w.id]}
              rect={rectOf(w)}
              z={20 + i}
              canDrag={!phone && !w.max}
              maximised={w.max}
              person={w.id === "messages"}
              onClose={() => closeWin(w.id)}
              onFocus={() => front(w.id)}
              onMove={(x, y) => moveWin(w.id, x, y)}
              onToggleMax={() => toggleMax(w.id)}
            >
              {w.id === "notes" ? (
                <NotesBody tab={notesTab} onTab={setNotesTab} onContact={(el) => openWin("messages", el)} />
              ) : w.id === "messages" ? (
                <MessagesBody />
              ) : w.id === "finder" ? (
                <FinderBody />
              ) : (
                <PhotosBody />
              )}
            </WindowFrame>
          ))
        : null}

      {/* Dock */}
      <nav aria-label="Dock" className="absolute inset-x-0 bottom-4 z-50 flex justify-center sm:bottom-5">
        <ul className="flex items-end gap-2 rounded-[22px] border border-white/35 bg-white/20 p-2 backdrop-blur-xl sm:gap-2.5">
          {DOCK.map(({ href, label, Icon, bg, dark, external, win, tab: notes }) => {
            const inner = (
              <>
                <span
                  className="grid h-11 w-11 place-items-center rounded-[12px] shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] sm:h-14 sm:w-14 sm:rounded-[14px]"
                  style={{ background: bg }}
                >
                  <Icon className={`h-5 w-5 sm:h-7 sm:w-7 ${dark ? "text-[#3a3a3c]" : "text-white"}`} strokeWidth={1.8} aria-hidden />
                </span>
                <span className="pointer-events-none absolute -top-9 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-[#1d1d1f]/85 px-2 py-1 text-xs text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 sm:block">
                  {label}
                </span>
                {isOpen(win) ? <span aria-hidden className="absolute -bottom-1.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-white" /> : null}
              </>
            );
            const cls = `group relative block rounded-[14px] transition-transform duration-200 motion-safe:[@media(hover:hover)]:hover:-translate-y-1.5 ${ring}`;
            return (
              <li key={label}>
                {external ? (
                  <a href={href} target="_blank" rel="noopener noreferrer" tabIndex={tab} aria-label={`${label} (opens in a new tab)`} className={cls}>
                    {inner}
                  </a>
                ) : (
                  <Link
                    href={href}
                    tabIndex={tab}
                    aria-label={label}
                    aria-haspopup={win ? "dialog" : undefined}
                    onClick={win ? via(win, notes) : undefined}
                    className={cls}
                  >
                    {inner}
                  </Link>
                )}
              </li>
            );
          })}
          <li aria-hidden className="mx-0.5 h-10 w-px self-center bg-white/40 sm:h-12" />
          <li>
            <a
              href={mailto}
              tabIndex={tab}
              onClick={via("messages")}
              aria-haspopup="dialog"
              aria-label={intro.ctaLabel}
              className={`group relative block rounded-[14px] transition-transform duration-200 motion-safe:[@media(hover:hover)]:hover:-translate-y-1.5 ${ring}`}
            >
              <span
                className="grid h-11 w-11 place-items-center rounded-[12px] shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] sm:h-14 sm:w-14 sm:rounded-[14px]"
                style={{ background: "linear-gradient(180deg,#f48fb1,#c2185b)" }}
              >
                <Mail className="h-5 w-5 text-white sm:h-7 sm:w-7" strokeWidth={1.8} aria-hidden />
              </span>
              <span className="pointer-events-none absolute -top-9 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-[#1d1d1f]/85 px-2 py-1 text-xs text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 sm:block">
                {intro.ctaLabel}
              </span>
              {isOpen("messages") ? <span aria-hidden className="absolute -bottom-1.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-white" /> : null}
            </a>
          </li>
        </ul>
      </nav>
    </div>
  );
}
