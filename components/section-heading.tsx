import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  description,
  index,
  className,
  align = "left",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  index?: string;
  className?: string;
  align?: "center" | "left";
}) {
  return (
    <div
      className={cn(
        "max-w-2xl",
        align === "center" ? "mx-auto text-center" : "text-left",
        className
      )}
    >
      {eyebrow && <p className="text-sm font-medium text-muted-foreground">{eyebrow}</p>}
      <h2 className="mt-2 text-2xl font-medium tracking-[-0.01em] sm:text-[2rem] sm:leading-tight">{title}</h2>
      {description && (
        <p className="mt-3 text-[17px] leading-relaxed text-muted-foreground">
          {description}
        </p>
      )}
    </div>
  );
}
