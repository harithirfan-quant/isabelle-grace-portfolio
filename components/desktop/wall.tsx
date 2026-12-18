import Image from "next/image";
import { Reveal } from "@/components/reveal";
import { wallItems, type WallItem } from "@/content/portfolio";

/**
 * The wall of wins: plain rounded photo cards, like the homepage.
 *
 * Cards with an `image` show the photo. Cards without one show a soft
 * colour tile, so the wall looks finished whether or not the artwork has
 * landed yet. Certificates are letterboxed whole, and clicking a photo opens it full size.
 */

const TONES: Record<string, string> = {
  paper: "bg-secondary",
  blush: "bg-[linear-gradient(135deg,#fce7f3,#ffe4e6)]",
  lilac: "bg-[linear-gradient(135deg,#ede9fe,#fae8ff)]",
  mint: "bg-[linear-gradient(135deg,#dcfce7,#ecfeff)]",
};

function WallCard({ item }: { item: WallItem }) {
  const tone = TONES[item.tone ?? "paper"] ?? TONES.paper;
  // Certificates hold documents, so they are letterboxed whole.
  // Plain photos fill the frame.
  const contained = item.imageContain === true;

  const body = (
    <>
      {item.image ? (
        <span className="relative mb-3 block aspect-[4/3] overflow-hidden rounded-[20px] bg-secondary">
          <Image
            src={item.image}
            alt={item.label}
            fill
            sizes="(max-width: 640px) 90vw, 320px"
            className={contained ? "object-contain" : "object-cover"}
          />
        </span>
      ) : (
        <span className={`mb-3 block aspect-[4/3] rounded-[20px] ${tone}`} aria-hidden />
      )}

      <span className="block px-1 font-medium leading-snug text-foreground">
        {item.label}
      </span>
      {item.caption ? (
        <span className="mt-0.5 block px-1 text-sm leading-snug text-muted-foreground">
          {item.caption}
        </span>
      ) : null}
    </>
  );

  return (
    <Reveal>
      <div
        className="group relative h-full"
      >
        {item.image ? (
          <a
            href={item.image}
            target="_blank"
            rel="noopener noreferrer"
            title="Open full size"
            className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            {body}
          </a>
        ) : (
          body
        )}
      </div>
    </Reveal>
  );
}

export function Wall() {
  return (
    <section id="wall" className="scroll-mt-24">
      <div className="container">
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
          <h2 className="text-2xl font-medium tracking-[-0.01em] sm:text-[2rem] sm:leading-tight">
            Pinned up
          </h2>
        </div>
        <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
          Awards, prizes and the keepsakes that came with them. Tap any photo to
          open it full size.
        </p>

        <div className="mt-8 grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {wallItems.map((item) => (
            <WallCard key={item.id} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}
